/* ==========================================================================
   SkillArco — Built-In Browser Database Engine (IndexedDB + Web Crypto)
   Structured per-user storage: zero external keys, PBKDF2 salted auth,
   device-bound browser lock, strict per-user privacy, and zero fake data.
   ========================================================================== */

(function () {
  const DB_NAME = "SkillArcoVaultDB";
  const DB_VERSION = 1;
  const SESSION_KEY = "sa_active_session_v3";
  const DEVICE_KEY = "sa_browser_device_seal_v3";
  const CACHE_VAULT_PREFIX = "sa_vault_cache_v3_";
  const CACHE_TEACHER_KEY = "sa_teacher_courses_v3";

  let dbInstance = null;

  function getOrCreateDeviceSeal() {
    let seal = localStorage.getItem(DEVICE_KEY);
    if (!seal) {
      const bytes = new Uint8Array(16);
      if (window.crypto?.getRandomValues) {
        crypto.getRandomValues(bytes);
      } else {
        for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
      }
      seal = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(DEVICE_KEY, seal);
    }
    return seal;
  }

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("users")) {
          const users = db.createObjectStore("users", { keyPath: "id" });
          users.createIndex("email", "email", { unique: true });
          users.createIndex("handle", "handle", { unique: true });
        }
        if (!db.objectStoreNames.contains("vaults")) {
          db.createObjectStore("vaults", { keyPath: "userId" });
        }
        if (!db.objectStoreNames.contains("teacher_courses")) {
          db.createObjectStore("teacher_courses", { keyPath: "id" });
        }
      };
      req.onsuccess = () => {
        dbInstance = req.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error);
    });
  }

  function idbGet(storeName, key) {
    return openDB().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, "readonly");
          const req = tx.objectStore(storeName).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function idbGetByIndex(storeName, indexName, value) {
    return openDB().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, "readonly");
          const req = tx.objectStore(storeName).index(indexName).get(value);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function idbPut(storeName, value) {
    return openDB().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, "readwrite");
          tx.objectStore(storeName).put(value);
          tx.oncomplete = () => resolve(value);
          tx.onerror = () => reject(tx.error);
        })
    );
  }

  function idbGetAll(storeName) {
    return openDB().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeName, "readonly");
          const req = tx.objectStore(storeName).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  function generateSalt() {
    const bytes = new Uint8Array(12);
    if (window.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function derivePasswordHash(password, salt) {
    if (window.crypto?.subtle) {
      const enc = new TextEncoder();
      const baseKey = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: enc.encode(salt), iterations: 100000, hash: "SHA-256" },
        baseKey,
        256
      );
      return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    return btoa(unescape(encodeURIComponent(salt + "::" + password)));
  }

  function slugifyHandle(name, email) {
    const base = (name || email.split("@")[0] || "member")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 22);
    const suffix = Math.random().toString(36).slice(2, 6);
    return `${base || "member"}-${suffix}`;
  }

  function emptyVault(userId = "") {
    return {
      userId,
      enrolled: [],
      completedLessons: [],
      completedTasks: [],
      quizHistory: [],
      badges: [],
      aiConfig: {
        mode: "offline",
        apiKey: "",
        workingModel: ""
      }
    };
  }

  function normalizeVault(vault, userId) {
    const base = emptyVault(userId);
    if (!vault) return base;
    return {
      ...base,
      ...vault,
      userId,
      enrolled: Array.isArray(vault.enrolled) ? vault.enrolled : [],
      completedLessons: Array.isArray(vault.completedLessons) ? vault.completedLessons : [],
      completedTasks: Array.isArray(vault.completedTasks) ? vault.completedTasks : [],
      quizHistory: Array.isArray(vault.quizHistory) ? vault.quizHistory : [],
      badges: Array.isArray(vault.badges) ? vault.badges : [],
      aiConfig: {
        ...base.aiConfig,
        ...(vault.aiConfig || {})
      }
    };
  }

  async function persistVault(userId, vault) {
    const clean = normalizeVault(vault, userId);
    writeJSON(CACHE_VAULT_PREFIX + userId, clean);
    try {
      await idbPut("vaults", clean);
    } catch {}
    return clean;
  }

  function getCachedVault(userId) {
    if (!userId) return emptyVault();
    return normalizeVault(readJSON(CACHE_VAULT_PREFIX + userId, null), userId);
  }

  async function hydrateFromIDB() {
    try {
      const session = getSession();
      if (session) {
        if (session.deviceSeal !== getOrCreateDeviceSeal()) {
          localStorage.removeItem(SESSION_KEY);
          return;
        }
        const vault = await idbGet("vaults", session.id);
        if (vault) writeJSON(CACHE_VAULT_PREFIX + session.id, normalizeVault(vault, session.id));
      }
      const customCourses = await idbGetAll("teacher_courses");
      if (customCourses.length) writeJSON(CACHE_TEACHER_KEY, customCourses);
    } catch {}
  }

  const ready = hydrateFromIDB();

  /* ------------------------------------------------------------------------
     Authentication (Browser-Locked IndexedDB + PBKDF2 Salted Hashing)
     ------------------------------------------------------------------------ */
  function getSession() {
    const s = readJSON(SESSION_KEY, null);
    if (!s) return null;
    if (s.deviceSeal && s.deviceSeal !== getOrCreateDeviceSeal()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  }

  function getProfileUrl(user) {
    const active = user || getSession();
    if (!active) return "login.html";
    return `profile.html?u=${encodeURIComponent(active.handle)}`;
  }

  async function signUp({ fullName, email, password, role, focusTrack }) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanRole = role === "Teacher" ? "Teacher" : "Student";
    const deviceSeal = getOrCreateDeviceSeal();

    const existing = await idbGetByIndex("users", "email", cleanEmail).catch(() => null);
    if (existing) {
      throw new Error("An account with this email is already registered on this browser. Please log in.");
    }

    const salt = generateSalt();
    const passwordHash = await derivePasswordHash(password, salt);
    const uid = "usr_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
    const handle = slugifyHandle(cleanName, cleanEmail);

    const record = {
      id: uid,
      handle,
      name: cleanName,
      email: cleanEmail,
      role: cleanRole,
      focusTrack: (focusTrack || "").trim(),
      salt,
      passwordHash,
      deviceSeal,
      createdAt: new Date().toISOString()
    };

    await idbPut("users", record);
    await persistVault(uid, emptyVault(uid));

    const session = {
      id: record.id,
      handle: record.handle,
      name: record.name,
      email: record.email,
      role: record.role,
      focusTrack: record.focusTrack,
      deviceSeal,
      createdAt: record.createdAt
    };
    writeJSON(SESSION_KEY, session);
    return session;
  }

  async function signIn({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const deviceSeal = getOrCreateDeviceSeal();
    const found = await idbGetByIndex("users", "email", cleanEmail).catch(() => null);

    if (!found) {
      throw new Error("No account found for this email on this browser. Please create an account first.");
    }
    if (found.deviceSeal && found.deviceSeal !== deviceSeal) {
      throw new Error("Security check failed: this account is locked to its originating browser profile.");
    }

    const hash = await derivePasswordHash(password, found.salt);
    if (hash !== found.passwordHash) {
      throw new Error("Incorrect password. Access denied.");
    }

    const vault = await idbGet("vaults", found.id).catch(() => null);
    if (vault) writeJSON(CACHE_VAULT_PREFIX + found.id, normalizeVault(vault, found.id));

    const session = {
      id: found.id,
      handle: found.handle,
      name: found.name,
      email: found.email,
      role: found.role,
      focusTrack: found.focusTrack,
      deviceSeal,
      createdAt: found.createdAt
    };
    writeJSON(SESSION_KEY, session);
    return session;
  }

  async function signOut() {
    localStorage.removeItem(SESSION_KEY);
  }

  /* ------------------------------------------------------------------------
     Per-User Vault Operations (Private to Signed-In Owner Only)
     ------------------------------------------------------------------------ */
  function getActiveVault() {
    const user = getSession();
    if (!user) return emptyVault();
    return getCachedVault(user.id);
  }

  async function updateUserAIConfig(partial) {
    const user = getSession();
    if (!user) throw new Error("Sign in to configure your private AI settings.");
    const vault = getCachedVault(user.id);
    vault.aiConfig = {
      ...vault.aiConfig,
      ...partial
    };
    await persistVault(user.id, vault);
    return vault.aiConfig;
  }

  function getUserAIConfig() {
    const user = getSession();
    if (!user) return { mode: "offline", apiKey: "", workingModel: "" };
    return getCachedVault(user.id).aiConfig;
  }

  async function unlockBadge(badgeId) {
    const user = getSession();
    if (!user) return false;
    const vault = getCachedVault(user.id);
    if (vault.badges.includes(badgeId)) return false;
    vault.badges.push(badgeId);
    await persistVault(user.id, vault);
    window.SkillArco?.showToast("New verified badge unlocked on your profile!");
    return true;
  }

  async function toggleEnroll(courseId) {
    const user = getSession();
    if (!user) {
      window.SkillArco?.showToast("Sign in to enroll and save progress to your profile.");
      return { requiresAuth: true, enrolled: false };
    }
    const vault = getCachedVault(user.id);
    const idx = vault.enrolled.indexOf(courseId);
    const added = idx === -1;
    if (added) vault.enrolled.push(courseId);
    else vault.enrolled.splice(idx, 1);
    await persistVault(user.id, vault);
    if (added) await unlockBadge("course-enrolled");
    return { requiresAuth: false, enrolled: added };
  }

  async function toggleLesson(courseId, lessonId) {
    const user = getSession();
    if (!user) {
      window.SkillArco?.showToast("Sign in to track your lesson completion.");
      return { requiresAuth: true, completed: false };
    }
    const vault = getCachedVault(user.id);
    if (!vault.enrolled.includes(courseId)) vault.enrolled.push(courseId);
    const idx = vault.completedLessons.indexOf(lessonId);
    const completed = idx === -1;
    if (completed) vault.completedLessons.push(lessonId);
    else vault.completedLessons.splice(idx, 1);
    await persistVault(user.id, vault);
    if (vault.completedLessons.length >= 2) await unlockBadge("lesson-finisher");
    return { requiresAuth: false, completed };
  }

  async function toggleTask(courseId, lessonId, taskId, allLessonTaskIds = []) {
    const user = getSession();
    if (!user) {
      window.SkillArco?.showToast("Sign in to use the interactive task checklist.");
      return { requiresAuth: true, completed: false, autoCompletedLesson: false };
    }
    const vault = getCachedVault(user.id);
    if (!vault.enrolled.includes(courseId)) vault.enrolled.push(courseId);

    const idx = vault.completedTasks.indexOf(taskId);
    const completed = idx === -1;
    if (completed) vault.completedTasks.push(taskId);
    else vault.completedTasks.splice(idx, 1);

    let autoCompletedLesson = false;
    if (
      completed &&
      allLessonTaskIds.length > 0 &&
      allLessonTaskIds.every((tid) => vault.completedTasks.includes(tid)) &&
      !vault.completedLessons.includes(lessonId)
    ) {
      vault.completedLessons.push(lessonId);
      autoCompletedLesson = true;
    }

    await persistVault(user.id, vault);
    if (vault.completedLessons.length >= 2) await unlockBadge("lesson-finisher");
    return { requiresAuth: false, completed, autoCompletedLesson };
  }

  async function recordQuizAttempt(result) {
    const user = getSession();
    if (!user) return false;
    const vault = getCachedVault(user.id);
    vault.quizHistory.unshift(result);
    vault.quizHistory = vault.quizHistory.slice(0, 40);
    await persistVault(user.id, vault);
    await unlockBadge("first-quiz");
    if (result.percent >= 80) await unlockBadge("honor-roll");
    if (result.bestStreak >= 3) await unlockBadge("streak-master");
    return true;
  }

  function exportMyVaultJSON() {
    const user = getSession();
    if (!user) return null;
    const vault = getCachedVault(user.id);
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        account: { name: user.name, handle: user.handle, role: user.role, focusTrack: user.focusTrack },
        learningData: {
          enrolled: vault.enrolled,
          completedLessons: vault.completedLessons,
          completedTasks: vault.completedTasks,
          quizHistory: vault.quizHistory,
          badges: vault.badges
        }
      },
      null,
      2
    );
  }

  /* ------------------------------------------------------------------------
     Teacher Role Permission: Publish Courses to Local Catalog
     ------------------------------------------------------------------------ */
  function getPublishedCourses() {
    const base = window.SKILLARCO_DATA?.courses || [];
    const custom = readJSON(CACHE_TEACHER_KEY, []);
    return [...custom, ...base];
  }

  async function publishTeacherCourse({ title, category, level, shortDesc, tags, videoId }) {
    const user = getSession();
    if (!user || user.role !== "Teacher") {
      throw new Error("Only signed-in Teachers have permission to publish courses.");
    }
    const id =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 32) +
      "-" +
      Date.now().toString(36).slice(-4);

    const cleanVideo = (videoId || "").trim() || "rfscVS0vtbw";
    const newCourse = {
      id,
      title: title.trim(),
      instructor: user.name,
      instructorRole: user.focusTrack || "SkillArco Instructor",
      authorId: user.id,
      level,
      category,
      duration: "Self-Paced · 2 Modules",
      price: "Free",
      image: "images/course-web-dev.jpg",
      alt: `${title.trim()} course workspace preview`,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 4),
      shortDesc: shortDesc.trim(),
      overview: shortDesc.trim(),
      lessons: [
        {
          id: `${id}-l1`,
          title: "1. Core Foundations & Guided Walkthrough",
          duration: "20 min",
          videoId: cleanVideo,
          videoTitle: `${title.trim()} — Lesson 1 Walkthrough`,
          summary: `Core concepts and practical workflow for ${title.trim()}.`,
          article: [
            `Welcome to ${title.trim()}. In this opening module you will establish the foundational mental model, inspect a clean starter example, and verify your first working output.`,
            `Focus on building small, verifiable increments rather than memorizing syntax—each task in the checklist below directly prepares you for the module assessment.`
          ],
          exercise: "Reproduce the core walkthrough step by step and verify the expected output.",
          tasks: [
            { id: `${id}-l1-t1`, text: "Watch the embedded walkthrough video and note 3 core patterns" },
            { id: `${id}-l1-t2`, text: "Complete the guided hands-on exercise locally" },
            { id: `${id}-l1-t3`, text: "Pass the inline Smart Check below" }
          ],
          smartCheck: {
            q: `What is the best first step when practicing ${title.trim()}?`,
            options: [
              "Build and verify one small working example",
              "Skip hands-on testing until the end",
              "Avoid checking outputs",
              "Copy code without understanding inputs"
            ],
            answer: 0,
            explain: "Verifying a small working example early locks in core concepts quickly."
          }
        },
        {
          id: `${id}-l2`,
          title: "2. Applied Mini-Project & Verification",
          duration: "30 min",
          videoId: cleanVideo,
          videoTitle: `${title.trim()} — Applied Project`,
          summary: "Combine core concepts into a portfolio-ready deliverable.",
          article: [
            `Now combine everything from Module 1 into a clean mini-project. Test at least two real-world edge cases and document your decisions clearly.`
          ],
          exercise: "Build and test a complete working feature from scratch.",
          tasks: [
            { id: `${id}-l2-t1`, text: "Implement the core project feature" },
            { id: `${id}-l2-t2`, text: "Test 2 edge cases and fix any issues" },
            { id: `${id}-l2-t3`, text: "Complete the matching quiz in Quiz Arena" }
          ],
          smartCheck: {
            q: "Why should every mini-project be tested against edge cases?",
            options: [
              "To catch real-world bugs before sharing your work",
              "To make the project slower",
              "To avoid writing clean structure",
              "Edge cases do not matter in practice"
            ],
            answer: 0,
            explain: "Testing edge cases ensures reliability in real production scenarios."
          }
        }
      ]
    };

    const existing = readJSON(CACHE_TEACHER_KEY, []);
    existing.unshift(newCourse);
    writeJSON(CACHE_TEACHER_KEY, existing);
    try {
      await idbPut("teacher_courses", newCourse);
    } catch {}
    return newCourse;
  }

  window.SkillArcoDB = {
    ready,
    getSession,
    getProfileUrl,
    signUp,
    signIn,
    signOut,
    getActiveVault,
    getUserAIConfig,
    updateUserAIConfig,
    unlockBadge,
    toggleEnroll,
    toggleLesson,
    toggleTask,
    recordQuizAttempt,
    exportMyVaultJSON,
    getPublishedCourses,
    publishTeacherCourse
  };
})();
