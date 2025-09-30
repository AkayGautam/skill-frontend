// pages/admin/categories/create.jsx
import { useState } from "react";
import { useRouter } from "next/router";   
import DashboardLayout from "../DashboardLayout";
 
const slugify = (text = "") =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // spaces -> dashes
    .replace(/[^a-z0-9\-]/g, "") // remove non-alphanumeric and non-dash
    .replace(/\-+/g, "-"); // collapse multiple dashes

export default function CreateCategory() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    slug: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // update form and auto-generate slug when name changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "name") {
        // only auto-generate slug if slug is empty OR equals previous auto slug
        // so user edits slug manually and we don't clobber it
        const prevAuto = slugify(prev.name);
        if (!prev.slug || prev.slug === prevAuto) {
          next.slug = slugify(value);
        }
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!form.slug.trim()) {
      setError("Slug is required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ""}/api/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
        }),
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed: ${res.status}`);
      }

      // success -> redirect to category list
      router.push("/admin/categories");
    } catch (err) {
      console.error("Create category error:", err);
      setError(err.message || "Server error");
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="container" style={{ padding: 20 }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title mb-0">Create Category</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Category Name</label>
                <input
                  id="name"
                  name="name"
                  className="form-control"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Web Development"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="slug" className="form-label">Slug (url)</label>
                <input
                  id="slug"
                  name="slug"
                  className="form-control"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="web-development"
                  required
                />
                <div className="form-text">
                  Slug is auto-generated from name but editable.
                </div>
              </div>

              {error && <div className="alert alert-danger">{error}</div>}

              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn-success-green wid-auto " type="submit" disabled={loading}>
                  {loading ? "Saving…" : "Create Category"}
                </button>
                <button
                  type="button"
                  className="btn bg-light"
                  onClick={() => router.push("/admin/categories")}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
