// /pages/student/component/Player.jsx
import React, { useEffect, useRef, useState } from "react";
import { fetchDummy, USE_DUMMY_API as _USE_DUMMY_API } from "./dummyApi";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const USE_DUMMY_API = _USE_DUMMY_API;

/* Helper: generic fetch with dummy-mode handling */
async function fetchJson(path, opts = {}) {
  const isFull = /^https?:\/\//i.test(path);
  const resolved = isFull ? path : `${API}${path.startsWith("/api") ? path : `/api${path}`}`;
  if (USE_DUMMY_API) return fetchDummy(path);
  const defaultOpts = { credentials: "include" };
  return fetch(resolved, { ...defaultOpts, ...opts });
}

/* Helper: Clean absolute or relative video URLs */
function ensureSingleUploadsPrefix(API_BASE, maybeUrl) {
  if (!maybeUrl) return null;
  let s = String(maybeUrl).trim();

  // If absolute → just clean duplicates
  if (/^https?:\/\//i.test(s)) {
    try {
      const urlObj = new URL(s);
      urlObj.pathname = urlObj.pathname.replace(/\/uploads\/+uploads\/+/g, "/uploads/");
      return urlObj.toString();
    } catch {
      return s.replace(/\/uploads\/+uploads\/+/g, "/uploads/");
    }
  }

  // Normalize relative path
  s = s.replace(/^\/+/, "");
  s = s.replace(/^(?:uploads\/)+/i, "uploads/");
  s = s.replace(/^public\/upload\//, "uploads/");
  s = s.replace(/^upload\//, "uploads/");
  if (!s.startsWith("uploads/")) s = `uploads/${s}`;
  return `${API_BASE.replace(/\/$/, "")}/${s}`;
}

/* ==============================================
   PLAYER COMPONENT
   ============================================== */
export default function Player({
  playerType,
  selectedLecture,
  html5Ref,
  isCoursePaid = false,
  previewDurationSeconds = 10,
  onPurchased,
  onWatched,            // NEW callback from parent
  watchThreshold = 0.9, // NEW prop (fraction)
}) {
  const localHtml5Ref = html5Ref || useRef(null);
  const [previewRemaining, setPreviewRemaining] = useState(previewDurationSeconds);
  const [locked, setLocked] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [unlockedUrl, setUnlockedUrl] = useState(null);
  const timerRef = useRef(null);

  // track if we've already reported watched for this lecture in this session
  const reportedRef = useRef({});

  /* 🧠 Watch progress tracker */
  const handleWatchProgress = async (e) => {
    if (!selectedLecture?.id) return;
    const video = e.target;
    const currentTime = Math.floor(video.currentTime);

    // Send every 5 seconds of playback (existing behaviour)
    if (currentTime > 0 && currentTime % 5 === 0) {
      try {
        await fetch(`${API}/api/progress/update`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            video_id: selectedLecture.id,
            watched_seconds: currentTime,
          }),
        });
        console.log(`[Progress] Updated: video ${selectedLecture.id} → ${currentTime}s`);
      } catch (err) {
        console.warn("Progress update failed:", err);
      }
    }

    // NEW: if we know durationSeconds, detect when we've crossed the watch threshold
    const durationSeconds = Number(selectedLecture?.durationSeconds || selectedLecture?.duration_seconds || 0);
    if (durationSeconds > 0 && !reportedRef.current[String(selectedLecture.id)]) {
      const thresholdSeconds = Math.ceil(durationSeconds * Number(watchThreshold || 0.9));
      if (currentTime >= thresholdSeconds) {
        reportedRef.current[String(selectedLecture.id)] = true;
        // 1) notify parent to mark locally
        try {
          if (typeof onWatched === "function") onWatched(selectedLecture.id);
        } catch (e) { console.warn("onWatched callback error", e); }

        // 2) send a final progress update to server marking as fully watched
        try {
          await fetch(`${API}/api/progress/update`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              video_id: selectedLecture.id,
              watched_seconds: durationSeconds,
            }),
          });
        } catch (err) {
          console.warn("Final progress update failed:", err);
        }
      }
    }
  };

  /* Reset on lecture change */
  useEffect(() => {
    setPreviewRemaining(previewDurationSeconds);
    setLocked(false);
    setUnlockedUrl(null);
    reportedRef.current = {};
    if (timerRef.current) clearInterval(timerRef.current);
  }, [selectedLecture, previewDurationSeconds]);

  /* --- Preview countdown --- */
  useEffect(() => {
    if (!selectedLecture || isCoursePaid || Number(selectedLecture.is_preview) === 1) return;

    const video = localHtml5Ref.current;
    if (!video) return;

    const checkTime = () => {
      if (!locked && video.currentTime >= previewDurationSeconds) {
        video.pause();
        setLocked(true);
      }
    };
    video.addEventListener("timeupdate", checkTime);
    return () => video.removeEventListener("timeupdate", checkTime);
  }, [selectedLecture, locked, isCoursePaid, previewDurationSeconds]);

  /* --- Simulated or real purchase --- */
  const doPurchase = async (videoId) => {
    setPurchasing(true);
    try {
      const res = await fetchJson(`/api/videos/${videoId}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_provider: "manual",
          payment_reference: `ui-${Date.now()}`,
        }),
      });
      const body = await res.json();
      if (res.ok && (body.success || body.purchaseId)) {
        // Try to get fresh access
        const access = await fetchJson(`/api/videos/${videoId}/access`);
        const accessBody = await access.json();
        if (accessBody.allowed && accessBody.video_url) {
          const cleanUrl = ensureSingleUploadsPrefix(API, accessBody.video_url);
          setUnlockedUrl(cleanUrl);
          setLocked(false);
          const v = localHtml5Ref.current;
          if (v) {
            v.src = cleanUrl;
            v.load();
            v.play?.();
          }
        }
        if (typeof onPurchased === "function") onPurchased(videoId);
      } else {
        alert("Purchase failed (dummy or test mode).");
      }
    } catch (e) {
      console.error("doPurchase error", e);
    } finally {
      setPurchasing(false);
    }
  };

  /* Compute clean URL */
  const rawUrl = selectedLecture?.video_url || unlockedUrl || null;
  const effectiveUrl = ensureSingleUploadsPrefix(API, rawUrl);
  const isHtml5 =
    playerType === "html5" ||
    (effectiveUrl && effectiveUrl.match(/\.(mp4|webm|ogg)(\?.*)?$/i));

  /* Overlay UI for locked preview */
  const renderLocked = () => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p style={{ marginBottom: 12 }}>
        Preview ended — purchase to continue watching
      </p>
      <button
        className="btn btn-primary"
        onClick={() => doPurchase(selectedLecture.id)}
        disabled={purchasing}
      >
        {purchasing ? "Processing…" : "Buy course — Unlock all lessons"}
      </button>
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: 280 }}>
      {effectiveUrl ? (
        isHtml5 ? (
          <video
            ref={localHtml5Ref}
            width="100%"
            controls
            src={effectiveUrl}
            style={{ display: "block", borderRadius: 0 }}
            onTimeUpdate={handleWatchProgress}
          />
        ) : (
          <div style={{ minHeight: 280, background: "#eee" }}>
            Video format not supported
          </div>
        )
      ) : (
        <div
          style={{
            minHeight: 280,
            background: "#eee",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          No playable source
        </div>
      )}

      {!isCoursePaid && !Number(selectedLecture?.is_preview) && !locked && (
        <div
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            background: "rgba(0,0,0,0.6)",
            color: "#fff",
            padding: "4px 8px",
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          Preview: {Math.max(0, Math.ceil(previewDurationSeconds - previewRemaining))} s
        </div>
      )}

      {locked && renderLocked()}
    </div>
  );
}
