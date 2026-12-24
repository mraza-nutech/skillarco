/* ==========================================================================
   SkillArco — Course Catalog Controller (Live Search, Filters & Synced Enroll)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("courses-grid");
  const filterWrap = document.getElementById("category-filters");
  const searchInput = document.getElementById("course-search");
  const levelSelect = document.getElementById("level-filter");
  const countEl = document.getElementById("course-count");
  if (!grid || !window.SkillArcoDB) return;

  let activeCategory = "All";

  function getCategories(courses) {
    return ["All", ...new Set(courses.map((c) => c.category))];
  }

  function renderFilters(courses) {
    if (!filterWrap) return;
    const cats = getCategories(courses);
    filterWrap.innerHTML = cats
      .map(
        (cat) => `
      <button type="button" class="filter-pill ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">
        ${cat}
      </button>`
      )
      .join("");

    filterWrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.cat;
        renderFilters(window.SkillArcoDB.getPublishedCourses());
        renderCourses();
      });
    });
  }

  function renderCourses() {
    const allCourses = window.SkillArcoDB.getPublishedCourses();
    const vault = window.SkillArcoDB.getActiveVault();
    const query = (searchInput?.value || "").trim().toLowerCase();
    const level = levelSelect?.value || "All";

    const filtered = allCourses.filter((c) => {
      const catMatch = activeCategory === "All" || c.category === activeCategory;
      const lvlMatch = level === "All" || c.level === level;
      const qMatch =
        !query ||
        c.title.toLowerCase().includes(query) ||
        c.shortDesc.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(query));
      return catMatch && lvlMatch && qMatch;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} ${filtered.length === 1 ? "course" : "courses"} available`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="panel-card" style="grid-column:1/-1;padding:36px 24px;text-align:center;">
          <h3 style="font-family:var(--font-display);margin:0 0 8px;">No matching courses</h3>
          <p style="margin:0;color:var(--ink-secondary);">Try clearing your search term or switching category filters.</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((c) => {
        const isEnrolled = vault.enrolled.includes(c.id);
        const doneCount = (c.lessons || []).filter((l) => vault.completedLessons.includes(l.id)).length;
        const pct = c.lessons?.length ? Math.round((doneCount / c.lessons.length) * 100) : 0;

        return `
        <article class="course-card">
          <a href="course-detail.html?id=${c.id}" class="course-thumb" aria-label="Open ${c.title}">
            <img src="${c.image}" alt="${c.alt}" loading="lazy">
            <span class="course-level-badge">${c.level}</span>
          </a>
          <div class="course-body">
            <div class="course-meta-top">
              <span>${c.category}</span>
              <span class="mono">${c.duration}</span>
            </div>
            <h2 class="course-title"><a href="course-detail.html?id=${c.id}">${c.title}</a></h2>
            <p class="course-desc">${c.shortDesc}</p>
            <div class="course-tags">
              ${(c.tags || []).map((t) => `<span class="tag-pill">${t}</span>`).join("")}
            </div>
            ${
              isEnrolled
                ? `<div style="margin-bottom:14px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:4px;">
                      <span style="color:var(--accent-secondary);font-weight:600;">Enrolled</span>
                      <span class="mono">${pct}% complete</span>
                    </div>
                    <div style="height:6px;background:var(--bg-subtle);border-radius:999px;overflow:hidden;">
                      <div style="height:100%;width:${pct}%;background:var(--accent-secondary);"></div>
                    </div>
                  </div>`
                : ""
            }
            <div class="course-footer">
              <a href="course-detail.html?id=${c.id}" class="btn btn-outline btn-sm">View Syllabus</a>
              <button type="button" class="btn ${isEnrolled ? "btn-secondary" : "btn-primary"} btn-sm" data-enroll-id="${c.id}">
                ${isEnrolled ? "✓ Enrolled" : "Enroll Free"}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-enroll-id]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const courseId = btn.dataset.enrollId;
        const res = await window.SkillArcoDB.toggleEnroll(courseId);
        if (res.requiresAuth) {
          setTimeout(() => {
            window.location.href = "login.html";
          }, 900);
          return;
        }
        window.SkillArco?.showToast(
          res.enrolled ? "Enrolled! Course synced to your private profile." : "Course removed from your enrollments."
        );
        renderCourses();
      });
    });
  }

  searchInput?.addEventListener("input", renderCourses);
  levelSelect?.addEventListener("change", renderCourses);

  renderFilters(window.SkillArcoDB.getPublishedCourses());
  renderCourses();
});
