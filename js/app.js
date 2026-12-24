/* ==========================================================================
   SkillArco — Core App Controller (Theme, Dual-Transport Gemini AI, Nav)
   AI settings live privately inside each user's Profile Settings — never in
   the public header.
   ========================================================================== */

(function () {
  const THEME_KEY = "sa_theme";

  /* ------------------------------------------------------------------------
     1. Resilient Hybrid AI Engine (Per-User Key + Netlify Proxy + Auto-Model)
     ------------------------------------------------------------------------ */
  const HybridAI = {
    getConfig() {
      return window.SkillArcoDB?.getUserAIConfig() || { mode: "offline", apiKey: "", workingModel: "" };
    },
    isLiveReady() {
      const cfg = this.getConfig();
      return cfg.mode === "hybrid" && (cfg.apiKey || "").trim().length > 15;
    },

    async discoverActiveModels(apiKey, cachedModel) {
      const preferred = [];
      if (cachedModel) preferred.push(cachedModel);
      preferred.push("gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite");

      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
        );
        if (res.ok) {
          const data = await res.json();
          const available = (data.models || [])
            .filter(
              (m) =>
                Array.isArray(m.supportedGenerationMethods) &&
                m.supportedGenerationMethods.includes("generateContent") &&
                /gemini/i.test(m.name) &&
                !/embedding|imagen|veo|tts|audio|vision-001/i.test(m.name)
            )
            .map((m) => m.name.replace(/^models\//, ""));

          const flash = available.filter((n) => /flash/i.test(n)).reverse();
          const other = available.filter((n) => !/flash/i.test(n)).reverse();
          return [...new Set([...flash, ...other, ...preferred])];
        }
      } catch {}

      return [...new Set(preferred)];
    },

    async callGemini(promptText, { expectJson = false, explicitKey = "" } = {}) {
      const cfg = this.getConfig();
      const apiKey = (explicitKey || cfg.apiKey || "").trim();
      if (!apiKey) throw new Error("Add your Gemini API key in Profile → Settings to use Live AI.");

      // 1. Prefer Netlify Serverless Function when deployed on Netlify (zero CORS)
      if (location.protocol.startsWith("http")) {
        try {
          const proxyRes = await fetch("/.netlify/functions/gemini-proxy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              apiKey,
              prompt: promptText,
              expectJson,
              preferredModel: cfg.workingModel || ""
            })
          });
          if (proxyRes.ok) {
            const payload = await proxyRes.json();
            if (payload.text) {
              if (!explicitKey && window.SkillArcoDB?.getSession()) {
                window.SkillArcoDB.updateUserAIConfig({ workingModel: payload.model }).catch(() => {});
              }
              return { text: payload.text, model: payload.model, source: `Gemini Live (${payload.model})` };
            }
          } else if (proxyRes.status !== 404 && proxyRes.status !== 405) {
            const errBody = await proxyRes.json().catch(() => ({}));
            if (errBody.error && /API key|permission|quota/i.test(errBody.error)) {
              throw new Error(errBody.error);
            }
          }
        } catch (err) {
          if (/API key|permission|quota/i.test(err.message || "")) throw err;
        }
      }

      // 2. Direct Google AI Studio Fallback (for local file / static preview)
      const candidates = await this.discoverActiveModels(apiKey, cfg.workingModel);
      let lastError = null;

      for (const model of candidates.slice(0, 6)) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
          const generationConfig = {
            temperature: expectJson ? 0.35 : 0.55,
            maxOutputTokens: expectJson ? 1800 : 700
          };
          if (expectJson) generationConfig.responseMimeType = "application/json";

          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig
            })
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            const msg = errData?.error?.message || `HTTP ${res.status}`;
            if (res.status === 400 && /API key/i.test(msg)) throw new Error(msg);
            if (res.status === 403) throw new Error(msg);
            lastError = new Error(msg);
            continue;
          }

          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            if (!explicitKey && window.SkillArcoDB?.getSession()) {
              window.SkillArcoDB.updateUserAIConfig({ workingModel: model }).catch(() => {});
            }
            return { text, model, source: `Gemini Live (${model})` };
          }
        } catch (err) {
          lastError = err;
          if (/API key|permission|quota/i.test(err.message || "")) break;
        }
      }

      throw lastError || new Error("Could not reach an active Gemini model.");
    },

    offlineRespond(question) {
      const q = question.toLowerCase();
      if (q.includes("python") || q.includes("ai") || q.includes("machine")) {
        return {
          source: "Smart Study Engine",
          title: "Recommended Python & AI Track",
          body: "Start with Applied Python & AI Foundations (Modules 1–3) with embedded walkthrough videos, guided articles, and interactive task checklists, then test yourself in the timed Python Quiz.",
          linkText: "Open Applied Python & AI →",
          linkHref: "course-detail.html?id=python-ai-foundations"
        };
      }
      if (q.includes("html") || q.includes("css") || q.includes("web") || q.includes("javascript")) {
        return {
          source: "Smart Study Engine",
          title: "Modern Web Development Track",
          body: "Open Modern Web Dev: HTML, CSS & JS to follow hands-on video lessons, mobile-first Grid exercises, and interactive task checklists.",
          linkText: "Open Modern Web Dev →",
          linkHref: "course-detail.html?id=modern-web-dev"
        };
      }
      if (q.includes("sql") || q.includes("database") || q.includes("data")) {
        return {
          source: "Smart Study Engine",
          title: "SQL & Relational Databases Track",
          body: "Jump into SQL & Data Essentials for Builders to watch practical database tutorials, practice JOINs, and complete your interactive checklist.",
          linkText: "Open SQL & Data Essentials →",
          linkHref: "course-detail.html?id=sql-data-essentials"
        };
      }
      if (q.includes("freelanc") || q.includes("job") || q.includes("career") || q.includes("portfolio")) {
        return {
          source: "Smart Study Engine",
          title: "Career & Freelance Launchpad",
          body: "Package your completed projects and verified SkillArco badges into Problem → Solution → Result case studies inside Freelancing & Side-Hustle Launchpad.",
          linkText: "Open Freelancing Launchpad →",
          linkHref: "course-detail.html?id=freelancing-side-hustle"
        };
      }
      return {
        source: "Smart Study Engine",
        title: "Structured SkillArco Study Path",
        body: `For "${question}", pick a matching track in the Course Catalog, follow its embedded video + task checklist, and launch a custom quiz in Quiz Arena. Signed-in members can connect a personal Gemini key anytime under Profile → Settings.`,
        linkText: "Browse Courses →",
        linkHref: "courses.html"
      };
    },

    async ask(question) {
      await window.SkillArcoDB?.unlockBadge("hybrid-ai-explorer");
      if (this.isLiveReady()) {
        try {
          const prompt = `You are SkillArco's concise, encouraging AI Learning Mentor. Answer clearly in 3-4 crisp sentences with a practical next step:\n\nQuestion: ${question}`;
          const res = await this.callGemini(prompt);
          return {
            source: res.source,
            title: "Gemini Live Mentor",
            body: res.text.replace(/\*\*/g, "").trim(),
            linkText: "Practice in Quiz Arena →",
            linkHref: "quiz.html"
          };
        } catch (err) {
          const fallback = this.offlineRespond(question);
          fallback.source = `Smart Study Engine (${err.message})`;
          return fallback;
        }
      }
      return this.offlineRespond(question);
    }
  };

  /* ------------------------------------------------------------------------
     2. Theme Switcher (Light Alabaster <-> Dark Obsidian)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const theme = localStorage.getItem(THEME_KEY) || "light";
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeButtons(theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    updateThemeButtons(next);
  }

  function updateThemeButtons(theme) {
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode");
      btn.innerHTML =
        theme === "dark"
          ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg><span class="btn-text-desktop">Light</span>`
          : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="btn-text-desktop">Dark</span>`;
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile-First Bottom Navigation & Auth Slot Sync
     ------------------------------------------------------------------------ */
  function injectMobileBottomNav() {
    if (document.querySelector(".mobile-bottom-nav")) return;
    const page = location.pathname.split("/").pop() || "index.html";
    const user = window.SkillArcoDB?.getSession();
    const profileHref = user ? window.SkillArcoDB.getProfileUrl(user) : "login.html";

    const bar = document.createElement("nav");
    bar.className = "mobile-bottom-nav no-print";
    bar.setAttribute("aria-label", "Mobile Navigation");
    bar.innerHTML = `
      <a href="index.html" class="${page === "index.html" || page === "" ? "active" : ""}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
        <span>Home</span>
      </a>
      <a href="courses.html" class="${page.includes("course") ? "active" : ""}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        <span>Courses</span>
      </a>
      <a href="quiz.html" class="${page === "quiz.html" ? "active" : ""}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        <span>Quiz</span>
      </a>
      <a href="${profileHref}" class="${page === "profile.html" || page === "login.html" || page === "signup.html" ? "active" : ""}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span>${user ? "Profile" : "Sign In"}</span>
      </a>
    `;
    document.body.appendChild(bar);
  }

  function updateAuthNav() {
    const user = window.SkillArcoDB?.getSession();
    const slot = document.getElementById("nav-auth-slot");
    if (!slot) return;
    if (user) {
      const profileUrl = window.SkillArcoDB.getProfileUrl(user);
      slot.innerHTML = `
        <a href="${profileUrl}" class="btn btn-outline btn-sm">${user.name.split(" ")[0]} · ${user.role}</a>
        <button type="button" class="btn btn-ghost btn-sm" id="nav-logout-btn">Log out</button>
      `;
      slot.querySelector("#nav-logout-btn").addEventListener("click", async () => {
        await window.SkillArcoDB.signOut();
        showToast("Signed out.");
        window.location.href = "index.html";
      });
    } else {
      slot.innerHTML = `
        <a href="login.html" class="btn btn-ghost btn-sm">Log in</a>
        <a href="signup.html" class="btn btn-primary btn-sm">Get Started</a>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     4. Toast, Confetti, Scroll Reveal & Home Prompt
     ------------------------------------------------------------------------ */
  function showToast(message) {
    let toast = document.getElementById("skillarco-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "skillarco-toast";
      toast.style.cssText =
        "position:fixed;bottom:78px;right:16px;left:16px;max-width:380px;margin-left:auto;z-index:1100;padding:12px 16px;border-radius:12px;background:var(--ink-primary);color:var(--bg-canvas);font-size:0.88rem;font-weight:600;box-shadow:var(--shadow-lg);transition:opacity 240ms ease;pointer-events:none;";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = "1";
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 3200);
  }

  function launchConfetti(intensity = 85) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let canvas = document.getElementById("confetti-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "confetti-canvas";
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#C84320", "#0D7A6B", "#F59E0B", "#1D4ED8", "#F9F8F4"];
    const pieces = Array.from({ length: intensity }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 7 + Math.random() * 5,
      h: 10 + Math.random() * 6,
      vy: 3.2 + Math.random() * 4.5,
      vx: (Math.random() - 0.5) * 3.5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.18,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frames = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++frames < 110) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in-view"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    items.forEach((el) => io.observe(el));
  }

  function initHomeInteractive() {
    const heroInput = document.getElementById("hero-prompt-input");
    const heroForm = document.getElementById("hero-prompt-form");
    const askInput = document.getElementById("ask-demo-input");
    const askForm = document.getElementById("ask-demo-form");
    const askPanel = document.getElementById("ask-demo-response");

    if (heroInput) {
      const phrases = [
        "Build a Python & AI study roadmap...",
        "How do I structure a freelance portfolio?",
        "Generate a 5-question quiz on SQL JOINs...",
        "Teach me responsive mobile-first CSS Grid..."
      ];
      let pIdx = 0;
      let cIdx = 0;
      let deleting = false;
      setInterval(() => {
        if (document.activeElement === heroInput || heroInput.value) return;
        const phrase = phrases[pIdx];
        if (!deleting) {
          cIdx++;
          heroInput.placeholder = phrase.slice(0, cIdx);
          if (cIdx >= phrase.length) deleting = true;
        } else {
          cIdx -= 2;
          heroInput.placeholder = phrase.slice(0, Math.max(0, cIdx));
          if (cIdx <= 0) {
            deleting = false;
            pIdx = (pIdx + 1) % phrases.length;
          }
        }
      }, 85);
    }

    async function runAsk(queryText) {
      if (!askPanel || !queryText.trim()) return;
      askPanel.classList.add("visible");
      askPanel.innerHTML = `<p class="mono" style="margin:0;color:var(--accent-primary);">Thinking with ${HybridAI.isLiveReady() ? "Gemini Live" : "Smart Study Engine"}...</p>`;
      const reply = await HybridAI.ask(queryText.trim());
      askPanel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong style="font-family:var(--font-display);font-size:1.18rem;">${reply.title}</strong>
          <span class="tag-pill">${reply.source}</span>
        </div>
        <p style="margin:0 0 14px;color:var(--ink-secondary);line-height:1.6;">${reply.body}</p>
        <a href="${reply.linkHref}" class="btn btn-primary btn-sm">${reply.linkText}</a>
      `;
    }

    heroForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = heroInput.value.trim() || "Build a Python & AI study roadmap";
      if (askInput) askInput.value = q;
      document.getElementById("ask-anything")?.scrollIntoView({ behavior: "smooth" });
      runAsk(q);
    });

    askForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      runAsk(askInput.value || "How do I start learning Python & AI?");
    });

    document.querySelectorAll("[data-ask-preset]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const text = chip.dataset.askPreset;
        if (askInput) askInput.value = text;
        runAsk(text);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    await window.SkillArcoDB?.ready;
    initTheme();
    injectMobileBottomNav();
    updateAuthNav();
    initScrollReveal();
    initHomeInteractive();

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", toggleTheme);
    });

    const menuBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.getElementById("primary-nav-links");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
    }
  });

  window.SkillArco = { HybridAI, showToast, launchConfetti, toggleTheme, updateAuthNav };
})();
