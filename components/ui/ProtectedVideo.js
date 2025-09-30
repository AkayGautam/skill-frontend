// components/ProtectedVideo.jsx
import React, { useEffect, useRef, useState } from "react";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function ProtectedVideo({ video, user }) {
  const videoRef = useRef(null);
  const [allowed, setAllowed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [processing, setProcessing] = useState(false);

  const videoUrl = video?.video_url
    ? (video.video_url.startsWith("http") ? video.video_url : `${API}${video.video_url}`)
    : null;

  useEffect(() => {
    if (!video?.id) return;
    setAllowed(false);
    setChecked(false);
    setOverlayVisible(false);

    // If preview => allow
    if (Number(video.is_preview) === 1) {
      console.log("[PV] preview video -> allowed");
      setAllowed(true);
      setChecked(true);
      return;
    }

    // If no logged-in user => will allow preview window only
    if (!user) {
      console.log("[PV] guest -> preview window only (not allowed beyond 10s)");
      setAllowed(false);
      setChecked(true);
      return;
    }

    // For logged-in users, check backend for access
    (async () => {
      try {
        console.log("[PV] checking access for video", video.id);
        const res = await fetch(`${API}/api/videos/${video.id}/access`, { credentials: "include" });
        const d = await res.json();
        console.log("[PV] access response:", d);
        setAllowed(Boolean(d.allowed));
      } catch (err) {
        console.error("[PV] access check failed", err);
        setAllowed(false);
      } finally {
        setChecked(true);
      }
    })();
  }, [video?.id, video?.is_preview, user]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    function onPlay() {
      // if not checked, pause and wait
      if (!checked) {
        console.log("[PV] play attempted before access check finished -> pausing");
        el.pause();
        setOverlayVisible(true);
        return;
      }
      // if not allowed -> allow play but enforce time stop
      if (!allowed && Number(video.is_preview) !== 1) {
        console.log("[PV] play allowed temporarily for preview window");
        return;
      }
      console.log("[PV] play allowed");
    }

    function onTimeUpdate() {
      if (!el || el.currentTime == null) return;
      if (!allowed && Number(video.is_preview) !== 1 && el.currentTime >= 10) {
        console.log("[PV] reached 10s -> pausing and showing overlay");
        el.pause();
        setOverlayVisible(true);
      }
    }

    el.addEventListener("play", onPlay);
    el.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [checked, allowed, video?.is_preview]);

  async function handlePurchaseDummy() {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    try {
      setProcessing(true);
      console.log("[PV] calling dummy purchase API...");
      const res = await fetch(`${API}/api/videos/${video.id}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amount: video.video_price || 0,
          currency: "INR",
          payment_provider: "dummy",
          payment_reference: "dummy-" + Date.now()
        })
      });
      const d = await res.json();
      console.log("[PV] purchase response:", d);
      if (res.ok && d.success) {
        // Unlock
        setAllowed(true);
        setOverlayVisible(false);
        // Print full video link in console for verification
        console.log("[PV] Full video URL:", videoUrl);
        // Resume playback
        try { videoRef.current && await videoRef.current.play(); } catch (e) { /* autoplay blocked */ }
      } else {
        alert(d.error || d.message || "Purchase failed");
      }
    } catch (err) {
      console.error("[PV] purchase error", err);
      alert("Purchase error");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div style={{ position: "relative", maxWidth: 900 }}>
      {!videoUrl ? (
        <div>No video URL</div>
      ) : (
        <video
          ref={videoRef}
          controls
          controlsList="nodownload"
          style={{ width: "100%", borderRadius: 6 }}
          src={videoUrl}
        />
      )}

      { (overlayVisible || (!checked && !allowed && Number(video.is_preview) !== 1)) && (
        <div style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "rgba(0,0,0,0.75)",
          color: "#fff",
          padding: 20,
          textAlign: "center",
          zIndex: 50
        }}>
          {!checked ? (
            <div>Checking access…</div>
          ) : !user ? (
            <div>
              <p>This is a preview. Login or register to purchase full access.</p>
              <button className="btn btn-primary" onClick={() => window.location.href = "/login"}>Login / Register</button>
            </div>
          ) : (
            <div>
              <p>Preview ended — unlock full access to continue watching.</p>
              <div style={{ marginBottom: 12 }}>Price: ₹{video.video_price || 0}</div>
              <button className="btn btn-success" onClick={handlePurchaseDummy} disabled={processing}>
                {processing ? "Processing…" : "Pay & Unlock (dummy)"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
