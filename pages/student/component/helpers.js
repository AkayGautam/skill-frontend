// /pages/student/component/helpers.js
export const formatTime = (seconds = 0) => {
  const s = Math.floor(Number(seconds) || 0);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  if (hh > 0) return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
};

export const parseDurationString = (str) => {
  if (str === undefined || str === null) return 0;
  const parts = String(str).split(":").map((p) => Number(p) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return Number(parts[0]) || 0;
  return 0;
};

export const detectPlayer = (url) => {
  if (!url) return null;
  const u = String(url);
  if (u.includes("youtube.com") || u.includes("youtu.be") || u.includes("youtube")) return "youtube";
  if (u.includes("vimeo.com")) return "vimeo";
  if (u.match(/\.(mp4|webm|ogg)(\?|$)/) || u.includes("/storage/") || u.includes("/media/")) return "html5";
  return u.includes("embed") ? (u.includes("youtube") ? "youtube" : u.includes("vimeo") ? "vimeo" : "html5") : "html5";
};
