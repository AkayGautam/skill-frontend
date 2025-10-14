// /pages/student/component/persistence.js
export const saveResume = (lectureId, seconds) => {
  if (!lectureId || typeof window === "undefined") return;
  try {
    const secs = Math.max(0, Math.floor(Number(seconds) || 0));
    localStorage.setItem(`resume_${lectureId}`, String(secs));
    const meta = { lectureId: String(lectureId), seconds: secs, savedAt: Date.now() };
    try { localStorage.setItem(`resume_meta_${lectureId}`, JSON.stringify(meta)); } catch (e) {}
    try { window.dispatchEvent(new Event("resume-updated")); } catch (e) {}
  } catch (e) {}
};

export const clearResume = (lectureId) => {
  if (!lectureId || typeof window === "undefined") return;
  try {
    localStorage.removeItem(`resume_${lectureId}`);
    localStorage.removeItem(`resume_meta_${lectureId}`);
    try { window.dispatchEvent(new Event("resume-updated")); } catch (e) {}
  } catch (e) {}
};

export const loadSaved = (lectureId) => {
  if (!lectureId || typeof window === "undefined") return 0;
  try {
    const m = localStorage.getItem(`resume_meta_${lectureId}`);
    if (m) {
      try {
        const parsed = JSON.parse(m);
        if (parsed && typeof parsed.seconds === "number") return parsed.seconds;
      } catch (e) {}
    }
    const v = localStorage.getItem(`resume_${lectureId}`);
    return v ? Number(v) : 0;
  } catch (e) {
    return 0;
  }
};

export const markWatched = (lectureId) => {
  if (!lectureId || typeof window === "undefined") return;
  try {
    localStorage.setItem(`watched_${lectureId}`, "1");
    try { window.dispatchEvent(new Event("resume-updated")); } catch (e) {}
  } catch (e) {}
};

export const clearWatched = (lectureId) => {
  if (!lectureId || typeof window === "undefined") return;
  try {
    localStorage.removeItem(`watched_${lectureId}`);
    try { window.dispatchEvent(new Event("resume-updated")); } catch (e) {}
  } catch (e) {}
};

export const loadWatchedFromStorage = () => {
  const map = {};
  if (typeof window === "undefined") return map;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.startsWith("watched_")) {
        const id = key.replace("watched_", "");
        map[id] = true;
      }
    }
  } catch (e) {}
  return map;
};
