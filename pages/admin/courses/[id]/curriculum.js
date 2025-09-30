// pages/admin/courses/[id]/curriculum.js
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import { Editor } from "@tinymce/tinymce-react";

export default function CourseCurriculumPage() {
  const router = useRouter();
  const { id: courseParam } = router.query; 

  const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

  const [section, setSection] = useState(null);
  const [course, setCourse] = useState(null); 
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const titleRef = useRef(null);

  // TinyMCE config
  const tinymceApiKey = "q7fog4aktx9u43tadcuxgg7qsbcvfbp6blttpzetba62ejux" || "";
  const editorInit = {
    height: 260,
    menubar: false,
    plugins: [
      "advlist autolink lists link image charmap preview anchor",
      "searchreplace visualblocks code fullscreen",
      "insertdatetime media table help wordcount",
    ],
    toolbar:
      "undo redo | formatselect | bold italic backcolor | \
      alignleft aligncenter alignright alignjustify | \
      bullist numlist outdent indent | removeformat | help",
  };

  useEffect(() => {
    if (!courseParam) return;
    (async () => {
      try {
        const url = `${API}/api/courses/${encodeURIComponent(courseParam)}`;
        const res = await axios.get(url);
        const data = res.data;
        if (data?.success && data?.course) {
          setCourse(data.course);
        } else if (data && typeof data === "object" && data.id) {
          setCourse(data);
        } else if (data?.data && data.data.id) {
          setCourse(data.data); 
        } else {
          setCourse(null);
        }
      } catch (err) {
        console.warn("[fetchCourse] error:", err?.response?.data || err.message || err);
        setCourse(null);
      }
    })();
  }, [courseParam]);

  useEffect(() => {
    if (!courseParam) return;
    fetchSection();
  }, [courseParam]);

  async function fetchSection() {
    setLoading(true);
    setError(null);
    try {
      const url = `${API}/api/courses/${encodeURIComponent(courseParam)}/sections`;
      const res = await axios.get(url);
      if (res.data?.success) {
        const rows = res.data.sections || [];
        if (rows.length > 0) {
          const s = rows[0]; 
          setSection(s);
          setTitle(s.title || "");
          setDescription(s.description || "");
        } else {
          setSection(null);
          setTitle("");
          setDescription("");
        }
      } else {
        setSection(null);
        setTitle("");
        setDescription("");
        setError(res.data?.message || "Failed to load curriculum");
      }
    } catch (err) {
      console.error("[fetchSection] error:", err);
      setError(err?.response?.data?.message || err.message || "Failed to load curriculum");
      setSection(null);
      setTitle("");
      setDescription("");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!courseParam) return alert("Course id not ready yet.");
    if (!title.trim()) return alert("Title is required.");

    setSaving(true);
    try {
      if (!section) {
        // Create
        const url = `${API}/api/courses/${encodeURIComponent(courseParam)}/sections`;
        const res = await axios.post(url, { title: title.trim(), description });
        if (res.data?.success) {
          const newSection = res.data.section || res.data?.sections?.[0] || null;
          setSection(newSection);
          setTitle(newSection?.title || title);
          setDescription(newSection?.description || description);

          // redirect back to edit page
          const idToUse = newSection?.course_id || courseParam;
          router.push(`/admin/courses/${idToUse}/edit`);
          return;
        } else {
          alert(res.data?.message || "Failed to create curriculum");
        }
      } else {
        // Update
        const url = `${API}/api/sections/${section.id}`;
        const res = await axios.put(url, { title: title.trim(), description });
        if (res.data?.success) {
          setSection(res.data.section || section);
          setTitle(res.data.section?.title || title);
          setDescription(res.data.section?.description || description);

          // redirect back to edit page
          const idToUse = res.data.section?.course_id || section.course_id || courseParam;
          router.push(`/admin/courses/${idToUse}/edit`);
          return;
        } else {
          alert(res.data?.message || "Failed to update curriculum");
        }
      }
    } catch (err) {
      console.error("[handleSave] error:", err);
      const msg = err?.response?.data?.message || err.message || "Save failed";
      alert(msg);
    } finally {
      setSaving(false);
    }
  }

  // Optional: delete the single curriculum (if you want that functionality)
  async function handleDelete() {
    if (!section) return;
    if (!confirm("Delete this curriculum?")) return;
    try {
      const url = `${API}/api/sections/${section.id}`;
      const res = await axios.delete(url);
      if (res.data?.success) {
        setSection(null);
        setTitle("");
        setDescription("");
        alert("Curriculum deleted.");
      } else {
        alert(res.data?.message || "Failed to delete");
      }
    } catch (err) {
      console.error("[handleDelete] error:", err);
      alert(err?.response?.data?.message || err.message || "Failed to delete");
    }
  }

  // Back to edit: prefer numeric course_id if we have section, else fallback to param or course.id
  function handleBackToEdit() {
    const idToUse = section?.course_id || course?.id || courseParam;
    router.push(`/admin/courses/${idToUse}/edit`);
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">
          Curriculum — {course?.title || section?.course_id || courseParam || "..."}
        </h1>
 
      </div>

      <section className="mb-6">
        {loading ? (
          <div>Loading…</div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1"> Title</label>
              <input
                ref={titleRef}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded p-2"
                placeholder="e.g. Introduction"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Editor
                 apiKey="q7fog4aktx9u43tadcuxgg7qsbcvfbp6blttpzetba62ejux"
                value={description}
                init={editorInit}
                onEditorChange={(content) => setDescription(content)}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-success-green prounded w-auto text-white mt-4"
              >
                {section ? (saving ? "Saving…" : "Update Curriculum") : (saving ? "Creating…" : "Create Curriculum")}
              </button>

                     <div className="d-block gap-2">
          {section && (
            <button
              onClick={handleDelete}
              className="btn-default-auto rounded mt-4"
            >
              Delete Curriculum
            </button>
          )}
        </div>

            </div>

            {error && <div className="text-sm text-red-600 mt-2">{String(error)}</div>}
          </form>
        )}
      </section>
    </div>
  );
}
