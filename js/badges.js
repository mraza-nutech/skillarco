/* ==========================================================================
   SkillArco — Verified Badges & Certificate Controller (Zero Fake Data)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const badgesGrid = document.getElementById("badges-grid");
  const summaryEl = document.getElementById("badges-summary");
  const certSection = document.getElementById("certificate-section");
  if (!badgesGrid || !window.SKILLARCO_DATA || !window.SkillArcoDB) return;

  const user = window.SkillArcoDB.getSession();
  const vault = window.SkillArcoDB.getActiveVault();
  const badges = window.SKILLARCO_DATA.badges || [];
  const earned = badges.filter((b) => vault.badges.includes(b.id));
  const totalXP = earned.reduce((s, b) => s + b.xp, 0);

  if (summaryEl) {
    if (!user) {
      summaryEl.innerHTML = `
        <div class="panel-card" style="padding:20px 22px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
          <div>
            <strong>Sign in to earn &amp; sync verified badges</strong>
            <div style="font-size:0.88rem;color:var(--ink-secondary);">Every badge and XP point is stored privately on your account — zero fake placeholders.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="login.html" class="btn btn-primary btn-sm">Log In</a>
            <a href="signup.html" class="btn btn-outline btn-sm">Create Account</a>
          </div>
        </div>`;
    } else {
      summaryEl.innerHTML = `
        <div class="stats-strip">
          <div class="stat-item"><div class="stat-value">${earned.length} / ${badges.length}</div><div class="stat-label">Badges Earned</div></div>
          <div class="stat-item"><div class="stat-value">${totalXP} XP</div><div class="stat-label">Verified XP</div></div>
          <div class="stat-item"><div class="stat-value">${vault.enrolled.length}</div><div class="stat-label">Enrolled Courses</div></div>
          <div class="stat-item"><div class="stat-value">${vault.quizHistory.length}</div><div class="stat-label">Quizzes Completed</div></div>
        </div>`;
    }
  }

  badgesGrid.innerHTML = badges
    .map((b) => {
      const isEarned = Boolean(user && vault.badges.includes(b.id));
      return `
      <article class="badge-card ${isEarned ? "earned" : "locked"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3 style="font-family:var(--font-display);font-size:1.25rem;margin:0;">${b.title}</h3>
          <span class="tag-pill" style="${isEarned ? "background:var(--accent-secondary-soft);color:var(--accent-secondary);border-color:var(--accent-secondary);" : ""}">
            ${isEarned ? "✓ Earned" : "Locked"} · +${b.xp} XP
          </span>
        </div>
        <p style="margin:0;font-size:0.88rem;color:var(--ink-secondary);line-height:1.55;">${b.criteria}</p>
      </article>`;
    })
    .join("");

  if (certSection) {
    if (!user) {
      certSection.innerHTML = `
        <div class="panel-card" style="padding:32px 24px;text-align:center;">
          <h2 class="section-title" style="font-size:1.7rem;">Verified <em>Skill Certificate</em></h2>
          <p style="color:var(--ink-secondary);max-width:520px;margin:0 auto 20px;">Create a free account and complete lessons or quizzes to generate your personalized, printable SkillArco Verified Skill Record.</p>
          <a href="signup.html" class="btn btn-tactile">Create Free Account →</a>
        </div>`;
    } else {
      certSection.innerHTML = `
        <div class="section-header no-print" style="margin-bottom:18px;">
          <h2 class="section-title" style="font-size:1.75rem;">Your Verified <em>Certificate</em></h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="${window.SkillArcoDB.getProfileUrl(user)}" class="btn btn-outline btn-sm">Open Full Profile</a>
            <button type="button" class="btn btn-tactile btn-sm" id="print-cert-btn">Print / Save PDF</button>
          </div>
        </div>
        <div class="certificate-frame">
          <div class="mono" style="font-size:0.78rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-primary);margin-bottom:10px;">
            SkillArco Verified Skill Record
          </div>
          <p style="margin:0 0 8px;color:var(--ink-secondary);">Awarded to</p>
          <h3 style="font-family:var(--font-display);font-size:clamp(1.8rem,4.5vw,2.6rem);margin:0 0 12px;font-style:italic;">${user.name}</h3>
          <p style="max-width:540px;margin:0 auto 22px;color:var(--ink-secondary);font-size:0.94rem;">
            ${vault.enrolled.length} Enrolled Course(s) · ${vault.completedLessons.length} Completed Lesson(s) · ${vault.quizHistory.length} Quiz Attempt(s) · ${totalXP} Verified XP
          </p>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Issued ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} · SkillArco Platform</div>
        </div>`;
      certSection.querySelector("#print-cert-btn")?.addEventListener("click", () => window.print());
    }
  }
});
