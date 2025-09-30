import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Editor } from "@tinymce/tinymce-react";
import DashboardLayout from "../../DashboardLayout";
import Link from "next/link"; // used already for curriculum button

// ✅ Slugify helper
const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "")
    .replace(/\-+/g, "-");

export default function EditCourse() {
  const router = useRouter();
  const { id } = router.query;

  const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    short_description: "",
    description: "",
    content: "",
    author_id: 1,
    category_id: "",
    level: "Beginner",
    language: "EN",
    duration: "",
    price: "",
    video_url: "",
    meta_title: "",
    meta_description: "",
    status: "draft",
    certificates_enabled: false,
    start_on: "",
    launch_fee: "",
    // keep category_id here
  });

  const [thumbnail, setThumbnail] = useState(null); // File object when user picks a new one
  const [thumbnailPreview, setThumbnailPreview] = useState(null); // local preview URL
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]); // for category select

  // ✅ Load existing course
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`${API}/api/courses/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          ...form,
          // protect against missing fields in returned object
          title: data.title ?? "",
          slug: data.slug ?? "",
          short_description: data.short_description ?? "",
          description: data.description ?? "",
          content: data.content ?? "",
          author_id: data.author_id ?? 1,
          category_id: data.category_id ?? data.category_id ?? "",
          level: data.level ?? "Beginner",
          language: data.language ?? "EN",
          duration: data.duration ?? "",
          price: data.price ?? "",
          video_url: data.video_url ?? "",
          meta_title: data.meta_title ?? "",
          meta_description: data.meta_description ?? "",
          status: data.status ?? "draft",
          certificates_enabled: Boolean(data.certificates_enabled),
          start_on: data.start_on ?? "",
          launch_fee: data.launch_fee ?? "",
        });

        // set thumbnail preview from returned path (if present)
        if (data.thumbnail) {
          // ensure no double slash
          const url = `${API}${data.thumbnail.startsWith("/") ? "" : "/"}${data.thumbnail}`;
          setThumbnailPreview(url);
        } else {
          setThumbnailPreview(null);
        }

        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading course:", err);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // fetch categories for select
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/api/categories`);
        const json = await res.json();
        // assume API returns array; if wrapped, adapt
        setCategories(Array.isArray(json) ? json : json?.categories ?? []);
      } catch (err) {
        console.warn("Failed to load categories:", err);
        setCategories([]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // cleanup created preview URL on unmount / change
  useEffect(() => {
    return () => {
      if (thumbnailPreview && thumbnailPreview.startsWith("blob:")) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, [thumbnailPreview]);

  // ✅ Auto-generate slug only if slug is empty
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newForm = { ...form, [name]: type === "checkbox" ? checked : value };

    if (name === "title" && !form.slug) {
      newForm.slug = slugify(value);
    }

    setForm(newForm);
  };

  // handle thumbnail file selection and preview
  const handleThumbnailPick = (file) => {
    if (!file) {
      setThumbnail(null);
      setThumbnailPreview(null);
      return;
    }
    setThumbnail(file);
    // create local preview
    const blobUrl = URL.createObjectURL(file);
    setThumbnailPreview(blobUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    for (const key in form) {
      // append booleans as 1/0 or leave as is; we'll stringify if needed
      formData.append(key, form[key]);
    }
    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    const res = await fetch(`${API}/api/courses/${id}`, {
      method: "PUT",
      body: formData,
    });

    if (res.ok) {
      router.push("/admin/courses");
    } else {
      const err = await res.json().catch(() => ({ error: "Unknown error" }));
      alert("Error: " + (err.error || err.message || JSON.stringify(err)));
    }
  };

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <DashboardLayout>
      <div className="container">
        <div className="border-none p-0">
          <div className="card-header border-none bg-primary">
            <h1 className="card-title mb-0">Edit Course</h1>
          </div>
          <div className="card-body p-0">
            <form onSubmit={handleSubmit} encType="multipart/form-data">
              <div className="row">
                <div className="col-md-9">
                  <div className="form-sidebar">
                    <div className="mb-3">
                      <label htmlFor="title" className="form-label">
                        Course Title
                      </label>
                      <input
                        type="text"
                        name="title"
                        id="title"
                        className="form-control"
                        value={form.title}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="slug" className="form-label">
                        Slug
                      </label>
                      <input
                        type="text"
                        name="slug"
                        id="slug"
                        className="form-control"
                        value={form.slug}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="short_description" className="form-label">
                        Short Description
                      </label>
                      <textarea
                        name="short_description"
                        id="short_description"
                        className="form-control"
                        value={form.short_description}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Full Description</label>
                      <Editor
                        apiKey="q7fog4aktx9u43tadcuxgg7qsbcvfbp6blttpzetba62ejux"
                        init={{
                          height: 300,
                          menubar: false,
                          plugins: "code link lists",
                          toolbar:
                            "undo redo | bold italic | alignleft aligncenter alignright | bullist numlist | link | code",
                        }}
                        value={form.description}
                        onEditorChange={(newValue) =>
                          setForm({ ...form, description: newValue })
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="content" className="form-label">
                        Course Content
                      </label>
                      <textarea
                        name="content"
                        id="content"
                        className="form-control"
                        value={form.content}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="meta_title" className="form-label">
                        Meta Title
                      </label>
                      <input
                        type="text"
                        name="meta_title"
                        id="meta_title"
                        className="form-control"
                        value={form.meta_title}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="meta_description" className="form-label">
                        Meta Description
                      </label>
                      <textarea
                        name="meta_description"
                        id="meta_description"
                        className="form-control"
                        value={form.meta_description}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-3">
                  <div className="form-sidebar">
                    <div className="mb-3">
                      <label htmlFor="status" className="form-label">
                        Status
                      </label>
                      <select
                        name="status"
                        id="status"
                        className="form-select"
                        value={form.status}
                        onChange={handleChange}
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    {/* Show current thumbnail preview if available */}
                    {thumbnailPreview && (
                      <div className="mb-3">
                        <label className="form-label">Current Thumbnail</label>
                        <div>
                          <img
                            src={thumbnailPreview}
                            alt="thumbnail"
                            style={{ maxWidth: "100%", borderRadius: 6 }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="mb-3">
                      <label htmlFor="thumbnail" className="form-label">
                        Replace Thumbnail
                      </label>
                      <input
                        type="file"
                        id="thumbnail"
                        accept="image/*"
                        className="form-control"
                        onChange={(e) => {
                          const f = e.target.files?.[0] ?? null;
                          handleThumbnailPick(f);
                        }}
                      />
                    </div>

                    <button type="submit" className="btn-success-green mb-2">
                      Update Course
                    </button>

                     <div className="mb-4">
                      <Link
                        href={`/admin/courses/${id}/curriculum`}
                        className="btn-default-auto rounded"
                      >
                        Edit Curriculum
                      </Link>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="price" className="form-label">
                        Price
                      </label>
                      <input
                        type="number"
                        name="price"
                        id="price"
                        className="form-control"
                        value={form.price}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="launch_fee" className="form-label">
                        Launch Fee
                      </label>
                      <input
                        type="number"
                        name="launch_fee"
                        id="launch_fee"
                        className="form-control"
                        placeholder="Launch Fee"
                        value={form.launch_fee}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="duration" className="form-label">
                        Duration
                      </label>
                      <input
                        type="text"
                        name="duration"
                        id="duration"
                        className="form-control"
                        value={form.duration}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="video_url" className="form-label">
                        Video URL
                      </label>
                      <input
                        type="text"
                        name="video_url"
                        id="video_url"
                        className="form-control"
                        value={form.video_url}
                        onChange={handleChange}
                      />
                    </div>

                    {/* Category select (new) */}
                    <div className="mb-3">
                      <label htmlFor="category_id" className="form-label">
                        Category
                      </label>
                      <select
                        name="category_id"
                        id="category_id"
                        className="form-select"
                        value={form.category_id || ""}
                        onChange={handleChange}
                      >
                        <option value="">Select category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="level" className="form-label">
                        Level
                      </label>
                      <select
                        name="level"
                        id="level"
                        className="form-select"
                        value={form.level}
                        onChange={handleChange}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="language" className="form-label">
                        Language
                      </label>
                      <select
                        name="language"
                        id="language"
                        className="form-select"
                        value={form.language}
                        onChange={handleChange}
                      >
                        <option value="EN">English</option>
                        <option value="HI">Hindi</option>
                      </select>
                    </div>

                    <div className="mb-3 form-check">
                      <input
                        type="checkbox"
                        name="certificates_enabled"
                        id="certificates_enabled"
                        className="form-check-input"
                        checked={form.certificates_enabled}
                        onChange={handleChange}
                      />
                      <label
                        htmlFor="certificates_enabled"
                        className="form-check-label"
                      >
                        Enable Certificates
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
