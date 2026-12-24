/* ==========================================================================
   SkillArco — Interactive Quiz Arena + Custom AI Quiz Builder Wizard
   Features smooth live shrinking time bar, pop + celebration overlay on
   correct answers, sad-face reaction on wrong/timeout, and auto-model
   Gemini JSON quiz generation.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
  await window.SkillArcoDB?.ready;
  const stage = document.getElementById("quiz-stage");
  const topicGrid = document.getElementById("quiz-topic-grid");
  const customForm = document.getElementById("custom-quiz-form");
  if (!stage || !window.SKILLARCO_DATA) return;

  const TILE_SHAPES = ["▲", "◆", "●", "■"];
  const TILE_CLASSES = ["tile-red", "tile-blue", "tile-gold", "tile-green"];

  let state = {
    courseId: null,
    title: "",
    questions: [],
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    secondsPerQ: 20,
    remainingMs: 20000,
    intervalId: null,
    locked: false
  };

  /* ------------------------------------------------------------------------
     Interactive Builder Pills (Difficulty, Question Count, Focus Topics, Pace)
     ------------------------------------------------------------------------ */
  let builder = {
    difficulty: "Intermediate",
    count: 5,
    secondsPerQ: 20,
    focusAreas: ["Core Concepts", "Real-World Scenarios"]
  };

  document.querySelectorAll("[data-qb-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      builder.difficulty = btn.dataset.qbDiff;
      document.querySelectorAll("[data-qb-diff]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-qb-count]").forEach((btn) => {
    btn.addEventListener("click", () => {
      builder.count = Number(btn.dataset.qbCount);
      document.querySelectorAll("[data-qb-count]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-qb-pace]").forEach((btn) => {
    btn.addEventListener("click", () => {
      builder.secondsPerQ = Number(btn.dataset.qbPace);
      document.querySelectorAll("[data-qb-pace]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("[data-qb-focus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.qbFocus;
      const idx = builder.focusAreas.indexOf(val);
      if (idx === -1) builder.focusAreas.push(val);
      else if (builder.focusAreas.length > 1) builder.focusAreas.splice(idx, 1);
      btn.classList.toggle("active", builder.focusAreas.includes(val));
    });
  });

  /* ------------------------------------------------------------------------
     Built-in Course Quiz Selector
     ------------------------------------------------------------------------ */
  function renderTopicSelector() {
    if (!topicGrid) return;
    const courses = window.SkillArcoDB ? window.SkillArcoDB.getPublishedCourses() : window.SKILLARCO_DATA.courses;
    const quizzes = window.SKILLARCO_DATA.quizzes;

    topicGrid.innerHTML = Object.keys(quizzes)
      .map((cid) => {
        const course = courses.find((c) => c.id === cid);
        const qz = quizzes[cid];
        return `
        <article class="panel-card" style="padding:20px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
          <div>
            <span class="tag-pill" style="margin-bottom:8px;">${course?.category || "Skill Check"}</span>
            <h3 style="font-family:var(--font-display);font-size:1.25rem;margin:6px 0 6px;">${qz.title}</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--ink-secondary);">${qz.questions.length} timed questions · interactive streak challenge</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-start-quiz="${cid}">Start Quiz →</button>
        </article>`;
      })
      .join("");

    topicGrid.querySelectorAll("[data-start-quiz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.startQuiz;
        const qz = quizzes[cid];
        if (qz) startQuiz(cid, qz.title, qz.questions, 20);
      });
    });
  }

  function startQuiz(courseId, title, questions, secondsPerQ = 20) {
    clearInterval(state.intervalId);
    state = {
      courseId,
      title,
      questions,
      index: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      secondsPerQ,
      remainingMs: secondsPerQ * 1000,
      intervalId: null,
      locked: false
    };
    stage.scrollIntoView({ behavior: "smooth", block: "start" });
    renderQuestion();
  }

  function showReactionBanner(type, streakVal) {
    const host = document.getElementById("quiz-reaction-host");
    if (!host) return;
    if (type === "correct") {
      host.innerHTML = `
        <div class="reaction-pop reaction-correct" role="status">
          <span class="reaction-emoji" aria-hidden="true">🎉</span>
          <div>
            <strong>Awesome! +100 pts</strong>
            <span>${streakVal >= 2 ? `🔥 ${streakVal}x Answer Streak!` : "Clean instinct — keep going!"}</span>
          </div>
        </div>`;
    } else {
      host.innerHTML = `
        <div class="reaction-pop reaction-wrong" role="status">
          <span class="reaction-emoji" aria-hidden="true">😢</span>
          <div>
            <strong>${type === "timeout" ? "Time ran out!" : "Oops — not quite!"}</strong>
            <span>Check the highlighted answer below and bounce back next round.</span>
          </div>
        </div>`;
    }
  }

  function renderQuestion() {
    clearInterval(state.intervalId);
    const q = state.questions[state.index];
    if (!q) return finishQuiz();

    const totalMs = state.secondsPerQ * 1000;
    state.remainingMs = totalMs;
    state.locked = false;

    const progressPct = Math.round((state.index / state.questions.length) * 100);

    stage.innerHTML = `
      <div class="quiz-hud">
        <div>
          <div class="mono" style="font-size:0.76rem;color:var(--ink-muted);text-transform:uppercase;">${state.title}</div>
          <div style="font-weight:700;">Question ${state.index + 1} of ${state.questions.length}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="tag-pill mono">Score: ${state.score}</span>
          <span class="tag-pill mono" style="background:var(--accent-soft);color:var(--accent-primary);border-color:var(--accent-primary);">Streak: ${state.streak}x</span>
          <span class="quiz-timer mono" id="quiz-timer">${state.secondsPerQ}s</span>
        </div>
      </div>

      <!-- Smooth Interactive Shrinking Time Bar -->
      <div class="quiz-timebar-track" aria-label="Question countdown timer">
        <div id="quiz-timebar-fill" class="quiz-timebar-fill" style="width:100%;"></div>
      </div>

      <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:var(--ink-muted);margin:6px 0 18px;">
        <span class="mono">Progress: ${progressPct}%</span>
        <span class="mono">${state.secondsPerQ}s per question</span>
      </div>

      <div id="quiz-reaction-host"></div>

      <h2 class="quiz-question-text">${q.q}</h2>

      <div class="quiz-tiles" id="quiz-tiles">
        ${q.options
          .map(
            (opt, idx) => `
          <button type="button" class="quiz-tile ${TILE_CLASSES[idx % 4]}" data-opt="${idx}">
            <span class="tile-shape" aria-hidden="true">${TILE_SHAPES[idx % 4]}</span>
            <span class="tile-label">${opt}</span>
          </button>`
          )
          .join("")}
      </div>

      <div id="quiz-feedback" style="display:none;margin-top:18px;padding:16px;border-radius:12px;border:1px solid var(--border-hairline);background:var(--bg-subtle);"></div>
    `;

    stage.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => handleAnswer(Number(btn.dataset.opt)));
    });

    const timerEl = document.getElementById("quiz-timer");
    const barEl = document.getElementById("quiz-timebar-fill");
    const startedAt = Date.now();

    state.intervalId = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      state.remainingMs = Math.max(0, totalMs - elapsed);
      const ratio = state.remainingMs / totalMs;
      const secs = Math.ceil(state.remainingMs / 1000);

      if (timerEl) {
        timerEl.textContent = `${secs}s`;
        timerEl.classList.toggle("urgent", secs <= 5);
      }
      if (barEl) {
        barEl.style.width = `${(ratio * 100).toFixed(1)}%`;
        barEl.classList.toggle("warn", ratio <= 0.5 && ratio > 0.25);
        barEl.classList.toggle("danger", ratio <= 0.25);
      }
      if (state.remainingMs <= 0) {
        clearInterval(state.intervalId);
        handleAnswer(-1);
      }
    }, 60);
  }

  function handleAnswer(selectedIdx) {
    if (state.locked) return;
    state.locked = true;
    clearInterval(state.intervalId);

    const q = state.questions[state.index];
    const isCorrect = selectedIdx === q.answer;

    if (isCorrect) {
      state.score++;
      state.streak++;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      showReactionBanner("correct", state.streak);
      window.SkillArco?.launchConfetti(40);
    } else {
      state.streak = 0;
      showReactionBanner(selectedIdx === -1 ? "timeout" : "wrong", 0);
    }

    stage.querySelectorAll("[data-opt]").forEach((btn) => {
      const idx = Number(btn.dataset.opt);
      btn.disabled = true;
      if (idx === q.answer) {
        btn.classList.add("is-correct", "pop-celebrate");
      } else if (idx === selectedIdx) {
        btn.classList.add("is-wrong", "shake-wrong");
      } else {
        btn.style.opacity = "0.4";
      }
    });

    const fb = document.getElementById("quiz-feedback");
    if (fb) {
      fb.style.display = "block";
      fb.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <strong style="color:${isCorrect ? "var(--accent-secondary)" : "var(--danger)"};">
              ${selectedIdx === -1 ? "Time's up!" : isCorrect ? "Correct!" : "Explanation:"}
            </strong>
            <p style="margin:6px 0 0;font-size:0.9rem;color:var(--ink-secondary);line-height:1.55;">${q.explain}</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">
            ${state.index + 1 < state.questions.length ? "Next Question →" : "See Final Score →"}
          </button>
        </div>
      `;
      fb.querySelector("#quiz-next-btn").addEventListener("click", () => {
        state.index++;
        renderQuestion();
      });
    }
  }

  async function finishQuiz() {
    clearInterval(state.intervalId);
    const total = state.questions.length;
    const percent = total ? Math.round((state.score / total) * 100) : 0;
    const user = window.SkillArcoDB?.getSession();

    const record = {
      courseId: state.courseId,
      title: state.title,
      score: state.score,
      total,
      percent,
      bestStreak: state.bestStreak,
      date: new Date().toLocaleDateString()
    };

    let synced = false;
    if (user && window.SkillArcoDB) {
      synced = await window.SkillArcoDB.recordQuizAttempt(record);
    }

    if (percent >= 60) window.SkillArco?.launchConfetti(100);

    stage.innerHTML = `
      <div style="text-align:center;padding:18px 8px;">
        <div style="font-size:2.6rem;margin-bottom:8px;">${percent >= 80 ? "🏆" : percent >= 60 ? "🎉" : "💪"}</div>
        <span class="tag-pill" style="background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);margin-bottom:12px;">
          ${synced ? "✓ Synced to Your Private Profile" : "Practice Run (Sign In to Save Score)"}
        </span>
        <h2 class="section-title" style="font-size:clamp(1.8rem,4vw,2.5rem);margin:8px 0;">
          You scored <em>${state.score} / ${total}</em> (${percent}%)
        </h2>
        <p style="color:var(--ink-secondary);margin:0 0 22px;">
          Best Streak: <strong class="mono">${state.bestStreak}x</strong> · ${
            percent >= 80
              ? "Honor Roll mastery achieved!"
              : percent >= 60
                ? "Great work — review missed concepts to hit 80%+."
                : "Solid warm-up! Review the module lessons and try again."
          }
        </p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" id="retry-quiz-btn">Retry Quiz</button>
          ${
            user
              ? `<a href="${window.SkillArcoDB.getProfileUrl(user)}" class="btn btn-tactile">View Synced Profile →</a>`
              : `<a href="login.html" class="btn btn-tactile">Sign In to Sync Results →</a>`
          }
        </div>
      </div>
    `;

    stage.querySelector("#retry-quiz-btn")?.addEventListener("click", () => {
      startQuiz(state.courseId, state.title, state.questions, state.secondsPerQ);
    });
  }

  /* ------------------------------------------------------------------------
     Custom AI Quiz Builder Submit (Auto-Model Gemini JSON + Smart Fallback)
     ------------------------------------------------------------------------ */
  function extractJsonArray(rawText) {
    const cleaned = rawText.replace(/```json|```/gi, "").trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.questions)) return parsed.questions;
    } catch {}
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Invalid JSON returned by AI");
  }

  function buildOfflineQuestions(topic, difficulty, count, focusList) {
    const bank = [
      {
        q: `[${difficulty}] When mastering ${topic}, what is the fastest way to verify true understanding?`,
        options: [
          "Building a small working example and testing real edge cases",
          "Reading notes passively without ever practicing",
          "Memorizing terms without knowing how they connect",
          "Skipping error handling completely"
        ],
        answer: 0,
        explain: `Hands-on implementation on ${topic} builds durable problem-solving recall.`
      },
      {
        q: `[${difficulty}] Regarding ${focusList[0] || "Core Concepts"} in ${topic}, which practice keeps projects maintainable?`,
        options: [
          "Splitting logic into small, well-named modules with clear inputs and outputs",
          "Putting every instruction into one giant unorganized file",
          "Avoiding all documentation and tests",
          "Ignoring unexpected user inputs"
        ],
        answer: 0,
        explain: "Modular boundaries make debugging and scaling significantly easier."
      },
      {
        q: `[${difficulty}] How should you diagnose a stubborn bug while working on ${topic}?`,
        options: [
          "Isolate the smallest reproducible case and inspect actual input/output values",
          "Randomly delete lines until the error disappears",
          "Ignore console or runtime error messages",
          "Rewrite the whole project from scratch immediately"
        ],
        answer: 0,
        explain: "Minimal reproduction pinpoints root causes cleanly without guesswork."
      },
      {
        q: `[${difficulty}] What makes a ${topic} portfolio project stand out to reviewers?`,
        options: [
          "A clear problem statement, clean architecture, and verifiable live demo",
          "A bare repository with no explanation",
          "Hardcoded placeholder numbers everywhere",
          "Broken mobile layouts"
        ],
        answer: 0,
        explain: "Clear problem-to-solution storytelling paired with a working demo proves real skill."
      },
      {
        q: `[${difficulty}] When optimizing a ${topic} workflow, what should come first?`,
        options: [
          "Measure the actual bottleneck before changing architecture",
          "Guess randomly without benchmarking",
          "Remove all input validation",
          "Disable error messages"
        ],
        answer: 0,
        explain: "Always measure first so optimization effort targets real bottlenecks."
      }
    ];
    return bank.slice(0, Math.min(count, bank.length));
  }

  customForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const topicInput = document.getElementById("custom-quiz-topic");
    const subtopicsInput = document.getElementById("custom-quiz-subtopics");
    const statusEl = document.getElementById("custom-quiz-status");
    const generateBtn = document.getElementById("generate-quiz-btn");
    const topic = (topicInput?.value || "").trim();
    const extraFocus = (subtopicsInput?.value || "").trim();
    if (!topic) return;

    const focusList = [...builder.focusAreas, ...(extraFocus ? [extraFocus] : [])];
    const isLive = window.SkillArco.HybridAI.isLiveReady();

    if (generateBtn) {
      generateBtn.disabled = true;
      generateBtn.textContent = isLive ? "Generating with Gemini AI..." : "Building Smart Quiz...";
    }
    if (statusEl) {
      statusEl.textContent = isLive
        ? `Auto-selecting active Gemini model to build ${builder.count} ${builder.difficulty} questions on "${topic}"...`
        : `Building ${builder.count} ${builder.difficulty} questions in Smart Offline Mode (add your Gemini key in Profile → Settings for custom AI generation)...`;
    }

    if (isLive) {
      try {
        const prompt = `Generate exactly ${builder.count} high-quality multiple-choice quiz questions about "${topic}".
Difficulty level: ${builder.difficulty}.
Focus areas to cover: ${focusList.join(", ")}.
Return ONLY a valid JSON array (no markdown fences, no commentary) where each object has:
{
  "q": "clear, specific question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 0,
  "explain": "1 crisp sentence explaining why the answer is correct"
}
Ensure "answer" is the exact integer index (0, 1, 2, or 3) of the correct option in "options".`;

        const res = await window.SkillArco.HybridAI.callGemini(prompt, { expectJson: true });
        const parsed = extractJsonArray(res.text);
        const valid = parsed.filter(
          (item) =>
            item &&
            typeof item.q === "string" &&
            Array.isArray(item.options) &&
            item.options.length === 4 &&
            Number.isInteger(item.answer) &&
            item.answer >= 0 &&
            item.answer <= 3
        );

        if (valid.length >= 2) {
          await window.SkillArcoDB?.unlockBadge("hybrid-ai-explorer");
          if (statusEl) {
            statusEl.innerHTML = `<span style="color:var(--accent-secondary);">✓ Generated ${valid.length} ${builder.difficulty} questions live via <strong>${res.model}</strong>!</span>`;
          }
          startQuiz("custom-ai", `${topic} (${builder.difficulty} · AI)`, valid.slice(0, builder.count), builder.secondsPerQ);
          if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.textContent = "Generate Interactive Quiz →";
          }
          return;
        }
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = `Live AI note (${err.message}) — launched Smart Offline quiz instead.`;
        }
      }
    }

    const fallback = buildOfflineQuestions(topic, builder.difficulty, builder.count, focusList);
    startQuiz("custom-offline", `${topic} (${builder.difficulty})`, fallback, builder.secondsPerQ);
    if (generateBtn) {
      generateBtn.disabled = false;
      generateBtn.textContent = "Generate Interactive Quiz →";
    }
  });

  renderTopicSelector();

  const urlCourse = new URLSearchParams(window.location.search).get("course");
  if (urlCourse && window.SKILLARCO_DATA.quizzes[urlCourse]) {
    const qz = window.SKILLARCO_DATA.quizzes[urlCourse];
    startQuiz(urlCourse, qz.title, qz.questions, 20);
  }
});
