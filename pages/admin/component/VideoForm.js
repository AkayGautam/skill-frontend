import React from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export default function VideoForm({
  lessons = [],
  initialData = null,
  defaultLessonId = null,
  onClose,
}) {
  const [title, setTitle] = React.useState(initialData?.title || "");
  const [lessonId, setLessonId] = React.useState(
    initialData?.lesson_id || defaultLessonId || ""
  );
  const [videoUrl, setVideoUrl] = React.useState(initialData?.video_url || "");
  const [file, setFile] = React.useState(null);
  const [isPreview, setIsPreview] = React.useState(
    Boolean(initialData?.is_preview)
  );
  const [price, setPrice] = React.useState(initialData?.video_price ?? 0);
  const [position, setPosition] = React.useState(initialData?.position ?? 0);
  const [saving, setSaving] = React.useState(false);
  const [note, setNote] = React.useState(null);

  async function handleUploadFile() {
    if (!file) return null;
    const fd = new FormData();
    fd.append("file", file);

    const uploadUrl = `${API_URL}/api/upload`;
    const res = await fetch(uploadUrl, {
      method: "POST",
      body: fd,
      credentials: "include",
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Upload failed");

    return data.url || data.fileUrl || data.video_url;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setNote(null);

    try {
      let finalUrl = videoUrl;
      if (file) finalUrl = await handleUploadFile();

      const payload = {
        title,
        filename: file?.name || initialData?.filename,
        video_url: finalUrl,
        is_preview: isPreview ? 1 : 0,
        video_price: parseFloat(price) || 0,
        position: parseInt(position || 0, 10),
      };

      let apiRes;
      if (initialData) {
        // Update
        apiRes = await fetch(`${API_URL}/api/videos/${initialData.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
      } else {
        // Create
        apiRes = await fetch(`${API_URL}/api/lessons/${lessonId}/videos`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ ...payload, lesson_id: lessonId }),
        });
      }

      const d = await apiRes.json();
      if (!apiRes.ok) throw new Error(d?.error || "Save failed");

      setNote("Saved successfully");
      if (typeof onClose === "function") onClose();
    } catch (err) {
      console.error("save video", err);
      setNote(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-3">
      {/* Header */}
 

      {/* Form Fields */}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-control"
          />
        </div>
 
        <div className="col-md-6">
          <label className="form-label">Lesson</label>
          <select
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="form-select"
          >
            <option value="">-- Select Lesson --</option>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title || l.name || l.slug}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label">Video URL (optional if uploading)</label>
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="form-control"
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">Or Upload File</label>
          <input
            type="file"
            accept="video/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="form-control"
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">Price</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="form-control"
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">Position</label>
          <input
            type="number"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="form-control"
          />
        </div>

        <div className="col-12">
          <div className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="isPreview"
              checked={isPreview}
              onChange={(e) => setIsPreview(e.target.checked)}
            />
            <label htmlFor="isPreview" className="form-check-label">
              Is Preview
            </label>
          </div>
        </div>
      </div>

      {/* Error or Note */}
      {note && <div className="alert alert-info mt-3">{note}</div>}

      {/* Actions */}
      <div className="d-flex justify-content-start gap-2 mt-4">
        <button
          type="button"
          onClick={onClose}
          className="btn-success-green px-4 w-auto"
        >
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn-default-auto w-auto">
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
