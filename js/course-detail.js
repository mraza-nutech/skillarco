/* ==========================================================================
   SkillArco — Interactive Course Classroom
   Embedded YouTube Video, Reading Articles, Exercises, Built-In Task
   Checklist Completer & Inline Smart Checks — synced live to IndexedDB.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", async () => {
  await window.SkillArcoDB?.ready;
  const root = document.getElementById("course-detail-root");
  if (!root || !window.SkillArcoDB) return;

  const params = new URLSearchParams(window.location.search);
  const allCourses = window.SkillArcoDB.getPublishedCourses();
  const courseId = params.get("id") || allCourses[0]?.id;
  const course = allCourses.find((c) => c.id === courseId) || allCourses[0];

  if (!course) {
    root.innerHTML = `<div class="panel-card" style="padding:32px;text-align:center;">Course not found. <a href="courses.html">Return to Catalog</a></div>`;
    return;
  }

  document.title = `${course.title} — SkillArco`;
  let activeLessonId = course.lessons[0]?.id || "";
  const answeredChecks = {};

  function render() {
    const user = window.SkillArcoDB.getSession();
    const vault = window.SkillArcoDB.getActiveVault();
    const isEnrolled = vault.enrolled.includes(course.id);
    const doneLessons = course.lessons.filter((l) => vault.completedLessons.includes(l.id)).length;
    const allTasks = course.lessons.flatMap((l) => l.tasks || []);
    const doneTasks = allTasks.filter((t) => vault.completedTasks.includes(t.id)).length;
    const pct = course.lessons.length ? Math.round((doneLessons / course.lessons.length) * 100) : 0;

    const currentLesson = course.lessons.find((l) => l.id === activeLessonId) || course.lessons[0];
    const currentLessonDone = vault.completedLessons.includes(currentLesson.id);
    const lessonTasks = currentLesson.tasks || [];
    const lessonTaskIds = lessonTasks.map((t) => t.id);
    const lessonTasksDone = lessonTasks.filter((t) => vault.completedTasks.includes(t.id)).length;
    const taskPct = lessonTasks.length ? Math.round((lessonTasksDone / lessonTasks.length) * 100) : 0;
    const checkState = answeredChecks[currentLesson.id];

    root.innerHTML = `
      <div style="margin-bottom:18px;">
        <a href="courses.html" class="btn btn-ghost btn-sm">← Back to Courses</a>
      </div>

      <!-- Course Header Card -->
      <section class="course-hero-card">
        <div class="course-hero-media">
          <img src="${course.image}" alt="${course.alt}">
        </div>
        <div class="course-hero-content">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span class="tag-pill">${course.category}</span>
            <span class="tag-pill">${course.level}</span>
            <span class="tag-pill mono">${course.duration}</span>
          </div>
          <h1 class="section-title" style="font-size:clamp(1.7rem,3.6vw,2.4rem);margin-bottom:10px;">${course.title}</h1>
          <p style="color:var(--ink-secondary);margin:0 0 14px;line-height:1.6;">${course.overview}</p>
          <div style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:16px;">
            Instructor: <strong style="color:var(--ink-primary);">${course.instructor}</strong> · ${course.instructorRole}
          </div>

          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
              <span>Course Progress · ${doneTasks}/${allTasks.length} Tasks Checked</span>
              <span class="mono" style="color:var(--accent-secondary);">${doneLessons}/${course.lessons.length} Modules (${pct}%)</span>
            </div>
            <div style="height:10px;background:var(--bg-subtle);border-radius:999px;overflow:hidden;border:1px solid var(--border-hairline);">
              <div style="height:100%;width:${pct}%;background:var(--accent-secondary);transition:width 260ms ease;"></div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn ${isEnrolled ? "btn-secondary" : "btn-tactile"}" id="detail-enroll-btn">
              ${isEnrolled ? "✓ Enrolled in Course" : "Enroll Free & Sync →"}
            </button>
            <a href="quiz.html?course=${course.id}" class="btn btn-outline">Full Course Quiz</a>
            ${user ? `<a href="${window.SkillArcoDB.getProfileUrl(user)}" class="btn btn-ghost">My Profile</a>` : ""}
          </div>
        </div>
      </section>

      <!-- Interactive Classroom Layout: Outline Sidebar + Active Module Workspace -->
      <section class="classroom-grid" style="margin-top:32px;">
        <!-- Course Outline Sidebar -->
        <aside class="panel-card classroom-outline">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h2 style="font-family:var(--font-display);font-size:1.3rem;margin:0;">Course Outline</h2>
            <span class="mono" style="font-size:0.76rem;color:var(--ink-muted);">${course.lessons.length} Modules</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${course.lessons
              .map((l) => {
                const isActive = l.id === currentLesson.id;
                const isDone = vault.completedLessons.includes(l.id);
                const tCount = (l.tasks || []).length;
                const tDone = (l.tasks || []).filter((t) => vault.completedTasks.includes(t.id)).length;
                return `
                <button type="button" class="outline-item ${isActive ? "active" : ""} ${isDone ? "done" : ""}" data-select-lesson="${l.id}">
                  <span class="outline-status" aria-hidden="true">${isDone ? "✓" : "▶"}</span>
                  <span style="flex:1;text-align:left;">
                    <span style="display:block;font-weight:600;font-size:0.9rem;line-height:1.3;">${l.title}</span>
                    <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">${l.duration} · ${tDone}/${tCount} tasks</span>
                  </span>
                </button>`;
              })
              .join("")}
          </div>
        </aside>

        <!-- Active Lesson Workspace -->
        <div class="classroom-main">
          <!-- 1. Embedded Interactive YouTube Video Player -->
          <article class="panel-card" style="padding:18px;margin-bottom:20px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
              <div>
                <span class="section-eyebrow" style="margin-bottom:4px;">Video Lesson · ${currentLesson.duration}</span>
                <h2 style="font-family:var(--font-display);font-size:1.55rem;margin:0;">${currentLesson.title}</h2>
              </div>
              <button type="button" class="btn ${currentLessonDone ? "btn-secondary" : "btn-outline"} btn-sm" id="toggle-active-lesson">
                ${currentLessonDone ? "✓ Module Completed" : "Mark Module Complete"}
              </button>
            </div>

            <div class="video-embed-wrap">
              <iframe
                src="https://www.youtube-nocookie.com/embed/${currentLesson.videoId || "rfscVS0vtbw"}?rel=0"
                title="${currentLesson.videoTitle || currentLesson.title}"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
                loading="lazy">
              </iframe>
            </div>
            <p style="margin:12px 0 0;font-size:0.86rem;color:var(--ink-muted);">
              Playing: <strong style="color:var(--ink-primary);">${currentLesson.videoTitle || currentLesson.title}</strong>
            </p>
          </article>

          <!-- 2. Structured Reading Article & Guided Exercise -->
          <article class="panel-card" style="padding:22px;margin-bottom:20px;">
            <span class="section-eyebrow">Lesson Article</span>
            <h3 style="font-family:var(--font-display);font-size:1.35rem;margin:0 0 12px;">Core Concepts &amp; Pattern Brief</h3>
            ${(currentLesson.article || [currentLesson.summary])
              .map((para) => `<p style="color:var(--ink-secondary);line-height:1.7;margin:0 0 12px;">${para}</p>`)
              .join("")}
            <div style="margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border-left:4px solid var(--accent-primary);">
              <div class="mono" style="font-size:0.74rem;text-transform:uppercase;color:var(--accent-primary);margin-bottom:4px;">Hands-On Exercise</div>
              <div style="font-size:0.92rem;line-height:1.55;">${currentLesson.exercise}</div>
            </div>
          </article>

          <!-- 3. Built-In Interactive Task Completer & Checklist -->
          <article class="panel-card" style="padding:22px;margin-bottom:20px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
              <div>
                <span class="section-eyebrow" style="margin-bottom:2px;">Built-In Task Completer</span>
                <h3 style="font-family:var(--font-display);font-size:1.35rem;margin:0;">Module Action Checklist</h3>
              </div>
              <span class="tag-pill mono" style="${taskPct === 100 ? "background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);" : ""}">
                ${lessonTasksDone}/${lessonTasks.length} Done (${taskPct}%)
              </span>
            </div>
            <div style="height:6px;background:var(--bg-subtle);border-radius:999px;overflow:hidden;margin-bottom:16px;">
              <div style="height:100%;width:${taskPct}%;background:var(--accent-secondary);transition:width 240ms ease;"></div>
            </div>
            <div class="task-checklist">
              ${lessonTasks
                .map((task) => {
                  const checked = vault.completedTasks.includes(task.id);
                  return `
                  <label class="task-check-row ${checked ? "checked" : ""}">
                    <input type="checkbox" data-task-id="${task.id}" ${checked ? "checked" : ""}>
                    <span>${task.text}</span>
                  </label>`;
                })
                .join("")}
            </div>
          </article>

          <!-- 4. Inline Smart Check (Mini-Quiz inside Course Outline) -->
          ${
            currentLesson.smartCheck
              ? `<article class="panel-card" style="padding:22px;">
                  <span class="section-eyebrow">Smart Knowledge Check</span>
                  <h3 style="font-family:var(--font-display);font-size:1.3rem;margin:0 0 14px;">${currentLesson.smartCheck.q}</h3>
                  <div class="smart-check-options">
                    ${currentLesson.smartCheck.options
                      .map((opt, idx) => {
                        let cls = "smart-opt";
                        if (checkState !== undefined) {
                          if (idx === currentLesson.smartCheck.answer) cls += " correct";
                          else if (idx === checkState) cls += " wrong";
                        }
                        return `<button type="button" class="${cls}" data-smart-opt="${idx}">${opt}</button>`;
                      })
                      .join("")}
                  </div>
                  ${
                    checkState !== undefined
                      ? `<div style="margin-top:14px;padding:12px 14px;border-radius:10px;background:var(--bg-subtle);font-size:0.88rem;">
                          <strong style="color:${checkState === currentLesson.smartCheck.answer ? "var(--accent-secondary)" : "var(--danger)"};">
                            ${checkState === currentLesson.smartCheck.answer ? "🎉 Spot on!" : "😢 Not quite — try reviewing the brief:"}
                          </strong>
                          <span style="color:var(--ink-secondary);"> ${currentLesson.smartCheck.explain}</span>
                        </div>`
                      : ""
                  }
                </article>`
              : ""
          }
        </div>
      </section>
    `;

    // Wire Enroll
    root.querySelector("#detail-enroll-btn")?.addEventListener("click", async () => {
      const res = await window.SkillArcoDB.toggleEnroll(course.id);
      if (res.requiresAuth) {
        setTimeout(() => (window.location.href = "login.html"), 900);
        return;
      }
      window.SkillArco?.showToast(res.enrolled ? "Enrolled! Progress synced to your profile." : "Unenrolled from course.");
      render();
    });

    // Wire Outline Module Selection
    root.querySelectorAll("[data-select-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLessonId = btn.dataset.selectLesson;
        render();
      });
    });

    // Wire Active Lesson Complete Button
    root.querySelector("#toggle-active-lesson")?.addEventListener("click", async () => {
      const res = await window.SkillArcoDB.toggleLesson(course.id, currentLesson.id);
      if (res.requiresAuth) {
        setTimeout(() => (window.location.href = "login.html"), 900);
        return;
      }
      if (res.completed) window.SkillArco?.launchConfetti(45);
      window.SkillArco?.showToast(res.completed ? "Module completed & synced!" : "Module marked incomplete.");
      render();
    });

    // Wire Interactive Task Checklist
    root.querySelectorAll("[data-task-id]").forEach((checkbox) => {
      checkbox.addEventListener("change", async () => {
        const res = await window.SkillArcoDB.toggleTask(
          course.id,
          currentLesson.id,
          checkbox.dataset.taskId,
          lessonTaskIds
        );
        if (res.requiresAuth) {
          checkbox.checked = false;
          setTimeout(() => (window.location.href = "login.html"), 900);
          return;
        }
        if (res.autoCompletedLesson) {
          window.SkillArco?.launchConfetti(60);
          window.SkillArco?.showToast("All module tasks complete! Module marked done.");
        }
        render();
      });
    });

    // Wire Inline Smart Check
    root.querySelectorAll("[data-smart-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.smartOpt);
        answeredChecks[currentLesson.id] = chosen;
        if (chosen === currentLesson.smartCheck.answer) {
          window.SkillArco?.launchConfetti(35);
        }
        render();
      });
    });
  }

  render();
});
