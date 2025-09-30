import { useState, useEffect  } from "react";
import { useRouter } from "next/router";
import { Editor } from "@tinymce/tinymce-react";
import DashboardLayout from "../DashboardLayout";

// ✅ Slugify helper
const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // spaces → dashes
    .replace(/[^a-z0-9\-]/g, "") // remove special chars
    .replace(/\-+/g, "-"); // collapse multiple dashes

export default function CreateCourse() {

  const [categories, setCategories] = useState([]);

  const router = useRouter();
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
    category_id: ""
  });

  const [thumbnail, setThumbnail] = useState(null);
 
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newForm = { ...form, [name]: type === "checkbox" ? checked : value };

    if (name === "title") {
      newForm.slug = slugify(value);
    }

    setForm(newForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    for (const key in form) {
      formData.append(key, form[key]);
    }
    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      router.push("/admin/courses");
    } else {
      const err = await res.json();
      alert("Error: " + err.error);
    }
  };

  useEffect(() => {
  const API = process.env.NEXT_PUBLIC_API_URL || "";
  fetch(`${API}/api/categories`)
    .then((r) => r.json())
    .then((data) => setCategories(data))
    .catch((err) => console.error("Failed loading categories", err));
}, []);

  return (
    <DashboardLayout>
      <div className="container">
        <div className="border-none p-0">
          <div className="card-header border-none bg-primary">
            <h1 className="card-title mb-0">Create Course</h1>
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
                        placeholder="Course Title"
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
                        placeholder="Slug"
                        value={form.slug}
                        onChange={handleChange}
                        readOnly // ✅ keep read-only to enforce auto generation
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="short_description"
                        className="form-label"
                      >
                        Short Description
                      </label>
                      <textarea
                        name="short_description"
                        id="short_description"
                        className="form-control"
                        placeholder="Short Description"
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
                        placeholder="Course Content"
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
                        placeholder="Meta Title"
                        value={form.meta_title}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label
                        htmlFor="meta_description"
                        className="form-label"
                      >
                        Meta Description
                      </label>
                      <textarea
                        name="meta_description"
                        id="meta_description"
                        className="form-control"
                        placeholder="Meta Description"
                        value={form.meta_description}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-md-3">
                  <div className="form-sidebar">

                    <div className="mb-3">
  <label htmlFor="category_id" className="form-label">Category</label>
  <select
    id="category_id"
    name="category_id"
    className="form-select"
    value={form.category_id || ""}
    onChange={handleChange}
  >
    <option value="">-- Select Category --</option>
    {categories.map((c) => (
      <option key={c.id} value={c.id}>{c.name}</option>
    ))}
  </select>
</div>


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
                      </select>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="thumbnail" className="form-label">
                        Upload Thumbnail
                      </label>
                      <input
                        type="file"
                        id="thumbnail"
                        accept="image/*"
                        className="form-control"
                        onChange={(e) => setThumbnail(e.target.files[0])}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn-success-green mb-4"
                    >
                      Save Course
                    </button>


                     <div className="mb-3">
                      <label htmlFor="price" className="form-label">
                        Start on
                      </label>
                      <input
                        type="text"
                        name="start_on"
                        id="start_on"
                        className="form-control"
                        placeholder="Price"
                        value={form.start_on}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="price" className="form-label">
                        Total Fee
                      </label>
                      <input
                        type="number"
                        name="price"
                        id="price"
                        className="form-control"
                        placeholder="Price"
                        value={form.price}
                        onChange={handleChange}
                      />
                    </div>


                      
                    <div className="mb-3">
                      <label htmlFor="price" className="form-label">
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
                        placeholder="Duration"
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
                        placeholder="Video URL"
                        value={form.video_url}
                        onChange={handleChange}
                      />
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
