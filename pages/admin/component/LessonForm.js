import React from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useRouter } from "next/router";
import Select from "react-select";   // 🔹 import react-select

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export default function LessonForm({ initialData = null, onClose }) {
  const router = useRouter();

  const [title, setTitle] = React.useState(initialData?.title || "");
  const [slug, setSlug] = React.useState(initialData?.slug || "");
  const [courseId, setCourseId] = React.useState(initialData?.course_id || "");
  const [isFree, setIsFree] = React.useState(initialData?.is_free || 0);
  const [description, setDescription] = React.useState(initialData?.description || "");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState(null);

  const [courses, setCourses] = React.useState([]);

  React.useEffect(() => {
    fetchCourses();
  }, []);

  async function fetchCourses() {
    try {
      const res = await fetch(`${API_URL}/api/courses`, { credentials: "include" });
      const data = await res.json();

      let list = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (Array.isArray(data.courses)) {
        list = data.courses;
      } else if (Array.isArray(data.data)) {
        list = data.data;
      }

      // map for react-select
      setCourses(list.map(c => ({ value: c.id, label: c.title })));
    } catch (err) {
      console.error("fetchCourses", err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (!courseId) throw new Error("Course is required");

      const payload = {
        title,
        slug,
        course_id: courseId,
        is_free: isFree ? 1 : 0,
        description,
      };

      const url = initialData
        ? `${API_URL}/api/lessons/${initialData.id}`
        : `${API_URL}/api/lessons`;

      const method = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || body?.message || `Save failed (${res.status})`);
      }

      if (typeof onClose === "function") onClose();

      router.push("/admin/lessons");
    } catch (err) {
      console.error("save lesson", err);
      setError(err.message || "Failed to save lesson");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-md-12">
          <label className="block text-sm">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="col-md-6 mt-3">
          <label className="block text-sm">Slug</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="col-md-6 mt-3">
          <label className="block text-sm">Course</label>
        <Select
  options={courses}
  value={courses.find(c => c.value == courseId) || null}
  onChange={(opt) => setCourseId(opt?.value || "")}
  placeholder="Search or select a course..."
  isSearchable
  menuPortalTarget={document.body}   // ⬅️ render dropdown at body level
  styles={{
    menuPortal: base => ({ ...base, zIndex: 9999 }), // ⬅️ ensure on top
  }}
/>
        </div>

        <div className="mt-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!isFree}
              onChange={(e) => setIsFree(e.target.checked)}
            />
            Free Lesson
          </label>
        </div>

        <div className="mt-2">
          <label className="block">Description</label>
          <Editor
            apiKey="q7fog4aktx9u43tadcuxgg7qsbcvfbp6blttpzetba62ejux"
            value={description}
            onEditorChange={(content) => setDescription(content)}
            init={{
              height: 200,
              menubar: false,
              plugins: "link lists code",
              toolbar:
                "undo redo | bold italic | alignleft aligncenter alignright | bullist numlist | code",
            }}
          />
        </div>

        {error && <div className="text-sm text-red-600 mt-3">{error}</div>}

        <div className="flex justify-end gap-2 mt-3">
          <button
            type="submit"
            disabled={saving}
            className="btn-success-green w-auto text-white rounded"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </form>
  );
}
