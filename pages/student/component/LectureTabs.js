// /pages/student/component/LectureTabs.jsx
import React, { useEffect, useState, useMemo } from "react";
import { formatTime } from "./helpers";

/**
 * LectureTabs
 * props:
 *  - lessons: array from API (lessons)
 *  - selectedLecture: currently selected lecture object
 *  - onSelectLecture: optional callback (lecture) => {}
 *  - courseSlug
 *  - watchedMap: object map of watched video ids
 */
export default function LectureTabs({
  lessons = [],
  selectedLecture = null,
  onSelectLecture = null,
  courseSlug = null,
  watchedMap = {},
}) {
  const lectureId = selectedLecture ? selectedLecture.id : "none";
  const [active, setActive] = useState("overview");
  const [notes, setNotes] = useState(() => (typeof window !== "undefined" ? localStorage.getItem(`notes_${lectureId}`) || "" : ""));
  const [qaText, setQaText] = useState("");
  const [qaList, setQaList] = useState(() => {
    try { return typeof window !== "undefined" ? JSON.parse(localStorage.getItem(`qa_${lectureId}`) || "[]") : []; } catch (e) { return []; }
  });
  const [expandedIds, setExpandedIds] = useState(() => new Set());

  // update notes/qa when selected lecture changes
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        setNotes(localStorage.getItem(`notes_${lectureId}`) || "");
        setQaList(JSON.parse(localStorage.getItem(`qa_${lectureId}`) || "[]"));
      }
    } catch (e) {}
  }, [lectureId]);

  // Try to use DOMPurify if available; otherwise fallback to a simple sanitizer
  const sanitizeHtml = useMemo(() => {
    if (typeof window !== "undefined" && window.DOMPurify) {
      return (dirty) => window.DOMPurify.sanitize(dirty);
    }

    // fallback sanitizer - removes <script> tags and inline event handlers (basic)
    return (dirty) => {
      if (!dirty || typeof dirty !== "string") return "";
      // remove script tags
      let cleaned = dirty.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
      // remove inline event handlers like onclick=, onerror= etc.
      cleaned = cleaned.replace(/\son\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, "");
      // optionally remove javascript: URL handlers in href/src
      cleaned = cleaned.replace(/(href|src)\s*=\s*(['"]?)\s*javascript:[^'"]*\2/gi, '$1=$2#removed$2');
      return cleaned;
    };
  }, []);

  const toggleExpand = (id) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const saveNotes = () => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(`notes_${lectureId}`, notes);
        const t = document.createElement("div");
        t.textContent = "Notes saved";
        Object.assign(t.style, { position: "fixed", right: "16px", bottom: "16px", padding: "8px 12px", background: "#0d6efd", color: "#fff", borderRadius: "6px" });
        document.body.appendChild(t);
        setTimeout(() => document.body.removeChild(t), 1100);
      }
    } catch (e) {}
  };
  const clearNotes = () => { setNotes(""); try { localStorage.removeItem(`notes_${lectureId}`); } catch (e) {} };

  const submitQuestion = () => {
    if (!qaText?.trim()) return;
    const item = { id: Date.now(), text: qaText.trim(), createdAt: new Date().toISOString(), reply: null };
    const next = [item, ...qaList];
    setQaList(next);
    try { localStorage.setItem(`qa_${lectureId}`, JSON.stringify(next)); } catch (e) {}
    setQaText("");
  };

  // If API uses `lessons` prop, map it directly
  const items = lessons && lessons.length > 0 ? lessons : (selectedLecture ? [selectedLecture] : []);

  return (
    <div className="p-0 border-0 mt-4">
      <style jsx>{`
        .react-tabs { display:flex; gap:8px; align-items:center; margin-bottom:12px; flex-wrap:wrap; }
        .react-tab-btn { padding:8px 14px; border-radius:12px; border:0; background:transparent; color:#6b7280; cursor:pointer; font-weight:700; }
        .react-tab-btn.active { background: linear-gradient(90deg,#6dd3ff 0%, #9b8cff 100%); color: white; box-shadow: 0 8px 20px rgba(16,24,40,0.08); }
        .tab-note-area { min-height:120px; background: linear-gradient(180deg,#fff 0%, #f7fbff 100%); border-radius:8px; padding:12px; }
        .lecture-item { padding:12px; border-radius:8px; margin-bottom:10px; background: #fff; border:1px solid #eef2ff; cursor:default; }
        .lecture-item.selected { box-shadow: 0 6px 18px rgba(16,24,40,0.06); border-color: #c7defc; }
        .lecture-title { display:flex; justify-content:space-between; gap:12px; align-items:center; }
        .lecture-meta { font-size:0.9rem; color:#6b7280; }
        .lecture-desc { margin-top:8px; color:#374151; }
        .lecture-row { display:flex; justify-content:space-between; align-items:center; gap:12px; }
        .lecture-row .left { flex:1; }
        .lecture-row .right { flex:0 0 auto; color:#6b7280; font-size:0.9rem; }
        .lecture-row.clickable { cursor:pointer; }
        .tick { color: #16a34a; font-weight:700; margin-left:8px; }
      `}</style>

      <div className="card-body p-0">
        <div className="react-tabs" role="tablist" aria-label="Lecture Tabs">
          <button className={`react-tab-btn ${active === "overview" ? "active" : ""}`} onClick={() => setActive("overview")}>Overview</button>
          <button className={`react-tab-btn ${active === "qa" ? "active" : ""}`} onClick={() => setActive("qa")}>Q&A</button>
          <button className={`react-tab-btn ${active === "notes" ? "active" : ""}`} onClick={() => setActive("notes")}>Notes</button>
          <button className={`react-tab-btn ${active === "ann" ? "active" : ""}`} onClick={() => setActive("ann")}>Announcements</button>
        </div>

        <div className="tab-body">
          {active === "overview" && (
            <div>
              <h6 className="fw-bold mb-3">All Lectures</h6>

              {items.length === 0 && <div className="text-muted">No lessons found.</div>}

              {items.map(item => {
                const isSelected = selectedLecture && selectedLecture.id === item.id;
                const isExpanded = expandedIds.has(item.id);
                // use item.description which comes as HTML string from API
                const rawHtml = item.description || "";
                const safeHtml = sanitizeHtml(rawHtml);
                const isWatched = watchedMap && (watchedMap[String(item.id)] || watchedMap[item.id]);

                return (
                  <div key={item.id} className={`lecture-item ${isSelected ? "selected" : ""}`}>
                    {/* Make whole title row clickable: toggle expand + select lecture if callback provided */}
                    <div
                      className={`lecture-title lecture-row clickable`}
                      onClick={() => {
                        toggleExpand(item.id);
                        if (onSelectLecture) onSelectLecture(item);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          toggleExpand(item.id);
                          if (onSelectLecture) onSelectLecture(item);
                        }
                      }}
                    >
                      <div className="left">
                        <div style={{fontWeight:700, fontSize: "1rem", display: "flex", alignItems: "center" }}>
                          <span>{item.title || "Untitled"}</span>
                          {isWatched && <span className="tick">✓</span>}
                        </div>
                        <div className="lecture-meta">
                          {item.position != null ? `#${item.position}` : ""}
                          {item.durationSeconds ? ` • ${formatTime(item.durationSeconds)}` : ""}
                        </div>
                      </div>

                      <div className="right">
                        {isSelected ? "Current" : ""}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="lecture-desc" dangerouslySetInnerHTML={{ __html: safeHtml }} />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {active === "qa" && (
            <div>
              <h6 className="fw-bold text-dark mb-2">Ask a question</h6>
              <textarea className="form-control mb-3" rows="3" placeholder="Write your question here..." value={qaText} onChange={(e) => setQaText(e.target.value)} />
              <div className="d-flex gap-2 mb-3">
                <button className="btn btn-primary btn-sm fw-bold" onClick={submitQuestion}>Submit</button>
                <button className="btn btn-outline-secondary btn-sm">Attach Screenshot</button>
              </div>

              <hr className="my-3" />
              <h6 className="fw-bold mb-2 text-dark">Recent Questions</h6>
              <div className="list-group small">
                {qaList.length === 0 && <div className="list-group-item">No questions yet.</div>}
                {qaList.map(q => (
                  <div key={q.id} className="list-group-item">
                    <p className="mb-1 text-dark fw-medium">{q.text}</p>
                    <small className="text-muted">{new Date(q.createdAt).toLocaleString()}</small>
                    {q.reply && <div className="mt-2"><small className="text-success">Instructor: {q.reply}</small></div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "notes" && (
            <div>
              <h6 className="fw-bold">Personal Notes</h6>
              <div className="tab-note-area mb-2">
                <textarea className="form-control border-0" style={{ background: "transparent" }} rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-outline-secondary btn-sm" onClick={clearNotes}>Clear</button>
                <button className="btn btn-primary btn-sm" onClick={saveNotes}>Save</button>
              </div>
            </div>
          )}

          {active === "ann" && (
            <div>
              <h6 className="fw-bold mb-3 text-dark">Course Announcements</h6>
              <div className="list-group">
                <div className="list-group-item">
                  <div className="d-flex justify-content-between">
                    <div>
                      <p className="mb-1 fw-medium">Live Q&A session on Friday</p>
                      <small className="text-muted">Join the instructor at 5 PM IST for a live Q&A session.</small>
                    </div>
                    <small className="text-muted">Oct 09</small>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
