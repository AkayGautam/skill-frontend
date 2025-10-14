// static/pages/student/component/VideoPlayer.jsx
import React, { useEffect, useState } from 'react';
import { apiGet, apiPost } from './apiClient';

export default function VideoPlayer({ courseId, videoId, previewFallback = true }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoMeta, setVideoMeta] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function checkAccess() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiGet(`/api/videos/${videoId}/access`);
        const payload = await (res.json ? res.json() : res.json()); // works for dummy/res
        // payload shape: { allowed: boolean, reason?, video, video_url, message? }
        if (cancelled) return;
        setAllowed(Boolean(payload.allowed));
        setVideoUrl(payload.video_url ?? null);
        setVideoMeta(payload.video ?? null);
      } catch (err) {
        console.error('Video access error', err);
        setError('Failed to check access');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    checkAccess();
    return () => (cancelled = true);
  }, [videoId]);

  const handlePurchase = async () => {
    setPurchasing(true);
    setError(null);
    try {
      const res = await apiPost(`/api/videos/${videoId}/purchase`, {
        // client-side payment flow would normally be here; this is a simplified call
        payment_provider: 'dummy',
        payment_reference: 'web-demo-' + Date.now(),
      });
      const body = await (res.json ? res.json() : res.json());
      if (body.success) {
        // re-check access
        const res2 = await apiGet(`/api/videos/${videoId}/access`);
        const payload = await (res2.json ? res2.json() : res2.json());
        setAllowed(Boolean(payload.allowed));
        setVideoUrl(payload.video_url ?? null);
      } else {
        setError(body.error || body.message || 'Purchase failed');
      }
    } catch (err) {
      console.error('Purchase error', err);
      setError('Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) return <div>Checking access…</div>;
  if (error) return <div style={{ color: 'crimson' }}>{error}</div>;

  // If allowed -> show video player
  if (allowed && videoUrl) {
    return (
      <div>
        <video width="720" controls src={videoUrl}>
          Your browser does not support the video element.
        </video>
        {videoMeta && <div style={{ marginTop: 8 }}>{videoMeta.title}</div>}
      </div>
    );
  }

  // not allowed
  return (
    <div>
      <div style={{ padding: 12, border: '1px dashed #ccc', borderRadius: 6 }}>
        <div style={{ marginBottom: 8 }}>
          🔒 This video is locked — purchase required to play.
        </div>
        <button
          onClick={handlePurchase}
          disabled={purchasing}
          style={{
            padding: '8px 12px',
            borderRadius: 6,
            cursor: purchasing ? 'not-allowed' : 'pointer',
          }}
        >
          {purchasing ? 'Processing…' : 'Buy now'}
        </button>
        {previewFallback && videoMeta && videoMeta.is_preview && (
          <div style={{ marginTop: 8, color: '#666' }}>Preview available</div>
        )}
      </div>
    </div>
  );
}
