/* ==========================================================================
   SkillArco — Authentication Controller (Sign Up & Log In)
   Redirects every Student or Teacher straight to their private profile URL.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  if (!window.SkillArcoDB) return;

  const existing = window.SkillArcoDB.getSession();
  const alreadyBox = document.getElementById("already-signed-in");
  if (existing && alreadyBox) {
    alreadyBox.style.display = "flex";
    alreadyBox.innerHTML = `
      <div>
        <strong>Signed in as ${existing.name}</strong> (${existing.role})
      </div>
      <a href="${window.SkillArcoDB.getProfileUrl(existing)}" class="btn btn-primary btn-sm">Open My Profile →</a>
    `;
  }

  /* ------------------------------------------------------------------------
     1. Sign Up Form
     ------------------------------------------------------------------------ */
  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    const roleBtns = signupForm.querySelectorAll("[data-role]");
    const roleInput = document.getElementById("signup-role");
    const focusLabel = document.getElementById("focus-label");
    const focusInput = document.getElementById("signup-focus");
    const pwInput = document.getElementById("signup-password");
    const pwBar = document.getElementById("pw-strength-bar");
    const pwText = document.getElementById("pw-strength-text");
    const errorBox = document.getElementById("signup-error");
    const submitBtn = document.getElementById("signup-submit");

    roleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const role = btn.dataset.role;
        roleBtns.forEach((b) => b.classList.toggle("active", b === btn));
        if (roleInput) roleInput.value = role;
        if (focusLabel && focusInput) {
          if (role === "Teacher") {
            focusLabel.textContent = "Teaching Specialty";
            focusInput.placeholder = "e.g., Python & Machine Learning, Web Architecture";
          } else {
            focusLabel.textContent = "Primary Learning Goal";
            focusInput.placeholder = "e.g., AI Engineering, Full-Stack Web, Freelancing";
          }
        }
      });
    });

    pwInput?.addEventListener("input", () => {
      const val = pwInput.value;
      let score = 0;
      if (val.length >= 8) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^A-Za-z0-9]/.test(val)) score++;

      const widths = ["0%", "28%", "56%", "80%", "100%"];
      const colors = ["var(--border-hairline)", "var(--danger)", "var(--warning)", "var(--accent-secondary)", "var(--accent-secondary)"];
      const labels = ["Enter at least 8 characters", "Weak — add numbers or uppercase", "Fair — getting stronger", "Strong password", "Very strong password"];

      if (pwBar) {
        pwBar.style.width = widths[score];
        pwBar.style.background = colors[score];
      }
      if (pwText) pwText.textContent = labels[score];
    });

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.textContent = "";
      }

      const fullName = document.getElementById("signup-name").value.trim();
      const email = document.getElementById("signup-email").value.trim();
      const password = document.getElementById("signup-password").value;
      const confirmPw = document.getElementById("signup-confirm").value;
      const role = roleInput?.value || "Student";
      const focusTrack = focusInput?.value.trim() || "";

      if (fullName.length < 2) {
        return showFormError(errorBox, "Please enter your full name.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return showFormError(errorBox, "Please enter a valid email address.");
      }
      if (password.length < 8) {
        return showFormError(errorBox, "Password must be at least 8 characters long.");
      }
      if (password !== confirmPw) {
        return showFormError(errorBox, "Passwords do not match.");
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Creating private profile...";
      }

      try {
        const session = await window.SkillArcoDB.signUp({
          fullName,
          email,
          password,
          role,
          focusTrack
        });
        window.SkillArco?.showToast(`Welcome, ${session.name}! Opening your private profile...`);
        window.location.href = window.SkillArcoDB.getProfileUrl(session);
      } catch (err) {
        showFormError(errorBox, err.message || "Could not create account. Please try again.");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Create Private Account →";
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Log In Form
     ------------------------------------------------------------------------ */
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    const errorBox = document.getElementById("login-error");
    const submitBtn = document.getElementById("login-submit");

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (errorBox) {
        errorBox.style.display = "none";
        errorBox.textContent = "";
      }

      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      if (!email || !password) {
        return showFormError(errorBox, "Please enter both your email and password.");
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Signing in...";
      }

      try {
        const session = await window.SkillArcoDB.signIn({ email, password });
        window.SkillArco?.showToast(`Welcome back, ${session.name}!`);
        window.location.href = window.SkillArcoDB.getProfileUrl(session);
      } catch (err) {
        showFormError(errorBox, err.message || "Invalid email or password.");
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Log In to My Profile →";
        }
      }
    });
  }

  function showFormError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.style.display = "block";
  }
});
