/* ==========================================================================
   SkillArco — Private Synced User Profile (Overview, Teacher Studio & Settings)
   Gemini AI settings and local IndexedDB vault controls live strictly inside
   the signed-in user's private profile — never exposed on the public header.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
  await window.SkillArcoDB?.ready;
  const root = document.getElementById("profile-root");
  if (!root || !window.SkillArcoDB) return;

  const user = window.SkillArcoDB.getSession();
  const requestedHandle = new URLSearchParams(window.location.search).get("u");

  // 1. Strict Privacy Gate: Redirect guests to Sign In
  if (!user) {
    root.innerHTML = `
      <div class="panel-card" style="padding:36px 24px;text-align:center;max-width:520px;margin:24px auto;">
        <span class="coming-soon-pill" style="margin-bottom:12px;">Private Profile</span>
        <h1 class="section-title" style="font-size:1.9rem;">Sign in to view your workspace</h1>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">Every SkillArco profile is private and locked to its owner's browser vault. Log in or create a free account to access your courses, quiz scores, and settings.</p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <a href="login.html" class="btn btn-primary">Log In</a>
          <a href="signup.html" class="btn btn-outline">Create Account</a>
        </div>
      </div>`;
    return;
  }

  // 2. Strict Cross-User Isolation
  if (requestedHandle && requestedHandle !== user.handle) {
    root.innerHTML = `
      <div class="panel-card" style="padding:36px 24px;text-align:center;max-width:540px;margin:24px auto;border-color:var(--danger);">
        <span class="coming-soon-pill" style="background:var(--danger-soft);color:var(--danger);margin-bottom:12px;">Access Restricted</span>
        <h1 class="section-title" style="font-size:1.9rem;">Private Member Profile</h1>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">You do not have permission to view another member's private learning records or settings.</p>
        <a href="${window.SkillArcoDB.getProfileUrl(user)}" class="btn btn-primary">Go to My Profile →</a>
      </div>`;
    return;
  }

  if (!requestedHandle) {
    history.replaceState(null, "", window.SkillArcoDB.getProfileUrl(user));
  }

  let activeTab = new URLSearchParams(window.location.search).get("tab") || "overview";

  function renderProfile() {
    const vault = window.SkillArcoDB.getActiveVault();
    const aiCfg = vault.aiConfig || { mode: "offline", apiKey: "", workingModel: "" };
    const allCourses = window.SkillArcoDB.getPublishedCourses();
    const enrolledCourses = allCourses.filter((c) => vault.enrolled.includes(c.id));
    const badges = window.SKILLARCO_DATA?.badges || [];
    const earnedBadges = badges.filter((b) => vault.badges.includes(b.id));
    const totalXP = earnedBadges.reduce((sum, b) => sum + b.xp, 0);
    const initials = user.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const avgQuiz = vault.quizHistory.length
      ? Math.round(vault.quizHistory.reduce((s, q) => s + q.percent, 0) / vault.quizHistory.length) + "%"
      : "—";

    const isLiveAI = aiCfg.mode === "hybrid" && (aiCfg.apiKey || "").trim().length > 15;

    const overviewHTML = `
      <!-- Real Synced Stats Strip (Zero Fake Data) -->
      <div class="stats-strip no-print" style="margin-bottom:32px;">
        <div class="stat-item">
          <div class="stat-value">${enrolledCourses.length}</div>
          <div class="stat-label">Enrolled Courses</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${vault.completedLessons.length}</div>
          <div class="stat-label">Completed Modules</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${vault.completedTasks.length}</div>
          <div class="stat-label">Tasks Checked</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${vault.quizHistory.length} (${avgQuiz})</div>
          <div class="stat-label">Quizzes · ${totalXP} XP</div>
        </div>
      </div>

      <!-- 1. Synced Enrolled Courses -->
      <section class="no-print" style="margin-bottom:44px;">
        <div class="section-header" style="margin-bottom:18px;">
          <h2 class="section-title" style="font-size:1.7rem;">My <em>Enrolled Courses</em></h2>
          <a href="courses.html" class="btn btn-outline btn-sm">Explore Catalog →</a>
        </div>
        ${
          enrolledCourses.length
            ? `<div class="courses-grid">
                ${enrolledCourses
                  .map((c) => {
                    const done = c.lessons.filter((l) => vault.completedLessons.includes(l.id)).length;
                    const pct = c.lessons.length ? Math.round((done / c.lessons.length) * 100) : 0;
                    return `
                    <article class="course-card">
                      <div class="course-thumb"><img src="${c.image}" alt="${c.alt}"></div>
                      <div class="course-body">
                        <h3 class="course-title"><a href="course-detail.html?id=${c.id}">${c.title}</a></h3>
                        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:6px;">
                          <span>Progress</span>
                          <span class="mono" style="color:var(--accent-secondary);">${done}/${c.lessons.length} (${pct}%)</span>
                        </div>
                        <div style="height:8px;background:var(--bg-subtle);border-radius:999px;overflow:hidden;margin-bottom:14px;">
                          <div style="height:100%;width:${pct}%;background:var(--accent-secondary);"></div>
                        </div>
                        <div class="course-footer">
                          <a href="course-detail.html?id=${c.id}" class="btn btn-primary btn-sm">Continue →</a>
                          <a href="quiz.html?course=${c.id}" class="btn btn-outline btn-sm">Quiz</a>
                        </div>
                      </div>
                    </article>`;
                  })
                  .join("")}
              </div>`
            : `<div class="panel-card" style="padding:26px;text-align:center;">
                <p style="margin:0 0 14px;color:var(--ink-secondary);">You have not enrolled in any courses yet. Enroll in a course to track videos, tasks, and quizzes here.</p>
                <a href="courses.html" class="btn btn-primary btn-sm">Browse Free Courses →</a>
              </div>`
        }
      </section>

      <!-- 2. Synced Quiz Results Ledger -->
      <section class="no-print" style="margin-bottom:44px;">
        <div class="section-header" style="margin-bottom:18px;">
          <h2 class="section-title" style="font-size:1.7rem;">My <em>Quiz Results</em></h2>
          <a href="quiz.html" class="btn btn-outline btn-sm">Open Quiz Arena →</a>
        </div>
        ${
          vault.quizHistory.length
            ? `<div class="table-wrap">
                <table class="editorial-table">
                  <thead>
                    <tr><th>Quiz</th><th>Score</th><th>Accuracy</th><th>Best Streak</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    ${vault.quizHistory
                      .map(
                        (h) => `<tr>
                          <td><strong>${h.title}</strong></td>
                          <td class="mono">${h.score} / ${h.total}</td>
                          <td><span class="tag-pill">${h.percent}%</span></td>
                          <td class="mono">${h.bestStreak}x</td>
                          <td>${h.date}</td>
                        </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
            : `<div class="panel-card" style="padding:26px;text-align:center;">
                <p style="margin:0 0 14px;color:var(--ink-secondary);">No quiz attempts yet. Complete a timed or AI-generated quiz to see your real scores synced here.</p>
                <a href="quiz.html" class="btn btn-primary btn-sm">Start Your First Quiz →</a>
              </div>`
        }
      </section>

      <!-- 3. Synced Badges & Verified Certificate -->
      <section class="no-print" style="margin-bottom:44px;">
        <h2 class="section-title" style="font-size:1.7rem;margin-bottom:18px;">My <em>Badges</em></h2>
        <div class="badges-grid">
          ${badges
            .map((b) => {
              const earned = vault.badges.includes(b.id);
              return `
              <article class="badge-card ${earned ? "earned" : "locked"}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-family:var(--font-display);font-size:1.2rem;">${b.title}</strong>
                  <span class="tag-pill" style="${earned ? "background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);" : ""}">
                    ${earned ? "✓ Earned" : "Locked"} · +${b.xp} XP
                  </span>
                </div>
                <p style="margin:0;font-size:0.88rem;color:var(--ink-secondary);">${b.criteria}</p>
              </article>`;
            })
            .join("")}
        </div>
      </section>

      <!-- Printable Certificate -->
      <section>
        <div class="section-header no-print" style="margin-bottom:18px;">
          <h2 class="section-title" style="font-size:1.7rem;">Verified <em>Certificate</em></h2>
          <button type="button" class="btn btn-tactile btn-sm" id="profile-print-cert">Print / Save PDF</button>
        </div>
        <div class="certificate-frame">
          <div class="mono" style="font-size:0.78rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-primary);margin-bottom:10px;">
            SkillArco Verified Skill Record
          </div>
          <p style="margin:0 0 8px;color:var(--ink-secondary);">Awarded to</p>
          <h3 style="font-family:var(--font-display);font-size:clamp(1.8rem,4.5vw,2.6rem);margin:0 0 12px;font-style:italic;">${user.name}</h3>
          <p style="max-width:540px;margin:0 auto 22px;color:var(--ink-secondary);font-size:0.94rem;">
            ${enrolledCourses.length} Enrolled Course(s) · ${vault.completedLessons.length} Completed Module(s) · ${vault.quizHistory.length} Quiz Attempt(s) · ${totalXP} Verified XP
          </p>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Issued ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} · SkillArco Platform</div>
        </div>
      </section>
    `;

    const teacherHTML =
      user.role === "Teacher"
        ? `
        <section class="panel-card no-print" style="padding:24px;border-color:var(--accent-primary);">
          <span class="tag-pill" style="background:var(--accent-soft);color:var(--accent-primary);border-color:var(--accent-primary);">Teacher Studio</span>
          <h2 style="font-family:var(--font-display);font-size:1.6rem;margin:8px 0 4px;">Publish a New Course</h2>
          <p style="margin:0 0 18px;font-size:0.9rem;color:var(--ink-secondary);">Published courses appear immediately in the SkillArco Catalog with embedded video, reading articles, and interactive checklists.</p>
          <form id="teacher-publish-form" class="two-col-grid" style="gap:14px;">
            <div class="form-group" style="margin:0;">
              <label for="tc-title">Course Title</label>
              <input type="text" id="tc-title" placeholder="e.g., Applied Data Visualization" required>
            </div>
            <div class="form-group" style="margin:0;">
              <label for="tc-category">Category</label>
              <select id="tc-category">
                <option>AI &amp; Python</option>
                <option>Web Development</option>
                <option>Data &amp; SQL</option>
                <option>Career &amp; Business</option>
              </select>
            </div>
            <div class="form-group" style="margin:0;">
              <label for="tc-level">Difficulty Level</label>
              <select id="tc-level">
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div class="form-group" style="margin:0;">
              <label for="tc-tags">Tags (comma separated)</label>
              <input type="text" id="tc-tags" placeholder="Python, Charts, Analytics" required>
            </div>
            <div class="form-group" style="margin:0;grid-column:1/-1;">
              <label for="tc-video">YouTube Video ID (optional — e.g., rfscVS0vtbw)</label>
              <input type="text" id="tc-video" placeholder="Leave blank for default walkthrough video">
            </div>
            <div class="form-group" style="margin:0;grid-column:1/-1;">
              <label for="tc-desc">Short Description</label>
              <textarea id="tc-desc" rows="2" placeholder="Describe what learners will build in this course..." required></textarea>
            </div>
            <div style="grid-column:1/-1;">
              <button type="submit" class="btn btn-tactile">Publish Course to Catalog →</button>
            </div>
          </form>
        </section>`
        : "";

    const settingsHTML = `
      <div class="two-col-grid no-print" style="gap:20px;align-items:start;">
        <!-- Private Gemini AI Settings -->
        <section class="panel-card" style="padding:24px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="font-family:var(--font-display);font-size:1.5rem;margin:0;">Personal Gemini AI</h2>
            <span class="tag-pill" style="${isLiveAI ? "background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);" : ""}">
              ${isLiveAI ? `● Live${aiCfg.workingModel ? ` (${aiCfg.workingModel})` : ""}` : "Smart Offline Mode"}
            </span>
          </div>
          <p style="font-size:0.88rem;color:var(--ink-secondary);margin:0 0 18px;line-height:1.55;">
            Your API key is stored strictly inside your own private browser vault (IndexedDB). When enabled, SkillArco automatically discovers your newest available Gemini model and generates structured JSON quizzes &amp; mentor replies.
          </p>

          <div class="form-group">
            <label>AI Mode</label>
            <div class="role-switch">
              <button type="button" class="role-btn ${aiCfg.mode !== "hybrid" ? "active" : ""}" data-prof-ai-mode="offline">Smart Offline</button>
              <button type="button" class="role-btn ${aiCfg.mode === "hybrid" ? "active" : ""}" data-prof-ai-mode="hybrid">Gemini Live</button>
            </div>
          </div>

          <div class="form-group">
            <label for="prof-gemini-key">Your Gemini API Key (Google AI Studio)</label>
            <input type="password" id="prof-gemini-key" value="${aiCfg.apiKey || ""}" placeholder="AIzaSy..." autocomplete="off">
          </div>

          <div id="prof-ai-status" style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-hairline);font-size:0.84rem;margin-bottom:16px;">
            ${
              isLiveAI
                ? `Connected &amp; ready.${aiCfg.workingModel ? ` Active model: <strong>${aiCfg.workingModel}</strong>` : " Model auto-discovers on next request."}`
                : "Running in Smart Offline Mode. Paste a key and click Test &amp; Connect to enable live Gemini JSON quizzes."
            }
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" id="prof-test-ai-btn">Test &amp; Auto-Detect Model</button>
            <button type="button" class="btn btn-primary btn-sm" id="prof-save-ai-btn">Save AI Settings</button>
          </div>
        </section>

        <!-- Built-In Browser Vault & Privacy -->
        <section class="panel-card" style="padding:24px;">
          <h2 style="font-family:var(--font-display);font-size:1.5rem;margin:0 0 8px;">Private Browser Vault</h2>
          <p style="font-size:0.88rem;color:var(--ink-secondary);margin:0 0 18px;line-height:1.55;">
            SkillArco runs on a built-in, zero-setup <strong>IndexedDB</strong> database locked cryptographically to your browser with salted <strong>PBKDF2-SHA256</strong> authentication.
          </p>

          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:18px;font-size:0.86rem;">
            <div style="display:flex;justify-content:space-between;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);">
              <span style="color:var(--ink-secondary);">Storage Engine</span>
              <strong class="mono">IndexedDB · Local</strong>
            </div>
            <div style="display:flex;justify-content:space-between;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);">
              <span style="color:var(--ink-secondary);">Password Security</span>
              <strong class="mono">PBKDF2 (100k SHA-256)</strong>
            </div>
            <div style="display:flex;justify-content:space-between;padding:10px 12px;border-radius:10px;background:var(--bg-subtle);">
              <span style="color:var(--ink-secondary);">Account Isolation</span>
              <strong class="mono" style="color:var(--accent-secondary);">Browser-Locked ✓</strong>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-outline btn-sm" id="export-vault-btn">Export My Data (JSON)</button>
            <button type="button" class="btn btn-ghost btn-sm" id="settings-logout-btn">Sign Out</button>
          </div>
        </section>
      </div>
    `;

    root.innerHTML = `
      <!-- Private Profile Header -->
      <div class="profile-banner no-print">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          <div class="profile-avatar" aria-hidden="true">${initials}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <h1 style="font-family:var(--font-display);font-size:1.75rem;margin:0;">${user.name}</h1>
              <span class="tag-pill" style="background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);">${user.role}</span>
            </div>
            <div style="font-size:0.86rem;color:var(--ink-secondary);">${user.email}${user.focusTrack ? ` · ${user.focusTrack}` : ""}</div>
            <div class="mono" style="font-size:0.76rem;color:var(--ink-muted);margin-top:4px;">
              Private URL: /profile.html?u=${user.handle} · Vault: Browser-Locked IndexedDB
            </div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="courses.html" class="btn btn-primary btn-sm">Browse Courses</a>
          <a href="quiz.html" class="btn btn-outline btn-sm">Quiz Arena</a>
          <button type="button" class="btn btn-ghost btn-sm" id="profile-logout-btn">Log Out</button>
        </div>
      </div>

      <!-- Profile Navigation Tabs -->
      <div class="profile-tabs no-print" role="tablist">
        <button type="button" class="filter-pill ${activeTab === "overview" ? "active" : ""}" data-profile-tab="overview">Overview &amp; Progress</button>
        ${user.role === "Teacher" ? `<button type="button" class="filter-pill ${activeTab === "studio" ? "active" : ""}" data-profile-tab="studio">Teacher Studio</button>` : ""}
        <button type="button" class="filter-pill ${activeTab === "settings" ? "active" : ""}" data-profile-tab="settings">Settings &amp; Gemini AI</button>
      </div>

      <div id="profile-tab-content">
        ${activeTab === "settings" ? settingsHTML : activeTab === "studio" && user.role === "Teacher" ? teacherHTML : overviewHTML}
      </div>
    `;

    // Wire Profile Tabs
    root.querySelectorAll("[data-profile-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.profileTab;
        renderProfile();
      });
    });

    // Wire Logout
    const doLogout = async () => {
      await window.SkillArcoDB.signOut();
      window.location.href = "index.html";
    };
    root.querySelector("#profile-logout-btn")?.addEventListener("click", doLogout);
    root.querySelector("#settings-logout-btn")?.addEventListener("click", doLogout);

    // Wire Print Certificate
    root.querySelector("#profile-print-cert")?.addEventListener("click", () => window.print());

    // Wire Teacher Course Publisher
    root.querySelector("#teacher-publish-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await window.SkillArcoDB.publishTeacherCourse({
          title: document.getElementById("tc-title").value,
          category: document.getElementById("tc-category").value,
          level: document.getElementById("tc-level").value,
          tags: document.getElementById("tc-tags").value,
          videoId: document.getElementById("tc-video").value,
          shortDesc: document.getElementById("tc-desc").value
        });
        window.SkillArco.showToast("Course published live to your catalog!");
        e.target.reset();
        activeTab = "overview";
        renderProfile();
      } catch (err) {
        window.SkillArco.showToast(err.message);
      }
    });

    // Wire Settings Tab: Gemini AI Mode + Test + Save
    let pendingMode = aiCfg.mode || "offline";
    root.querySelectorAll("[data-prof-ai-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pendingMode = btn.dataset.profAiMode;
        root.querySelectorAll("[data-prof-ai-mode]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    root.querySelector("#prof-save-ai-btn")?.addEventListener("click", async () => {
      const keyVal = (document.getElementById("prof-gemini-key")?.value || "").trim();
      const modeVal = keyVal.length > 15 ? (pendingMode === "offline" ? "hybrid" : pendingMode) : "offline";
      await window.SkillArcoDB.updateUserAIConfig({ apiKey: keyVal, mode: modeVal });
      window.SkillArco.showToast("Private AI settings saved to your profile.");
      renderProfile();
    });

    root.querySelector("#prof-test-ai-btn")?.addEventListener("click", async () => {
      const keyVal = (document.getElementById("prof-gemini-key")?.value || "").trim();
      const statusEl = document.getElementById("prof-ai-status");
      if (!keyVal) {
        if (statusEl) statusEl.innerHTML = `<span style="color:var(--danger);">Enter a Gemini API key first.</span>`;
        return;
      }
      if (statusEl) statusEl.textContent = "Auto-discovering active Gemini model & verifying connection...";
      try {
        const res = await window.SkillArco.HybridAI.callGemini("Reply with exactly: SkillArco Gemini Online", {
          explicitKey: keyVal
        });
        await window.SkillArcoDB.updateUserAIConfig({
          apiKey: keyVal,
          mode: "hybrid",
          workingModel: res.model
        });
        await window.SkillArcoDB.unlockBadge("hybrid-ai-explorer");
        if (statusEl) {
          statusEl.innerHTML = `<strong style="color:var(--accent-secondary);">Connected!</strong> Auto-selected <code>${res.model}</code> — "${res.text.trim()}"`;
        }
        window.SkillArco.showToast(`Gemini Live connected (${res.model})!`);
      } catch (err) {
        if (statusEl) {
          statusEl.innerHTML = `<span style="color:var(--danger);">Connection failed: ${err.message}</span>`;
        }
      }
    });

    // Wire Export Vault JSON
    root.querySelector("#export-vault-btn")?.addEventListener("click", () => {
      const json = window.SkillArcoDB.exportMyVaultJSON();
      if (!json) return;
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `skillarco-${user.handle}-backup.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.SkillArco.showToast("Exported your private learning backup.");
    });
  }

  renderProfile();
});
