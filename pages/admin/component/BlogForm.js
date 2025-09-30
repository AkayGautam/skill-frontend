// components/BlogForm.js
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import Link from "next/link";

const CKEditor = dynamic(
  () => import("@ckeditor/ckeditor5-react").then((mod) => mod.CKEditor),
  { ssr: false }
);
const ClassicEditor = dynamic(
  () => import("@ckeditor/ckeditor5-build-classic"),
  { ssr: false }
);


function formatDateInput(value) {
  if (!value) return "";
  return value.includes("T") ? value.split("T")[0] : value;
}

export default function BlogForm({ initial = {}, onSuccess }) {
  const [blog, setBlog] = useState({
    blogName: "",
    blogDiscription: "",
    authorName: "",
    metatitle: "",
    metaDiscription: "",
    createdAt: "",
    image: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  const initialIdRef = useRef(initial?.id ?? null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initial.image || "");
  const objectUrlRef = useRef(null);

  useEffect(() => {
    const incomingId = initial?.id ?? null;

    if (initialIdRef.current !== incomingId) {
      initialIdRef.current = incomingId;
      setIsDirty(false);
      setBlog({
        blogName: initial.blogName ?? "",
        blogDiscription: initial.blogDiscription ?? "",
        authorName: initial.authorName ?? "",
        metatitle: initial.metatitle ?? "",
        metaDiscription: initial.metaDiscription ?? "",
        createdAt: formatDateInput(initial.createdAt),
        image: initial.image ?? ""
      });

      setSelectedFile(null);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      setPreviewUrl(initial.image || "");
      return;
    }

    if (!isDirty) {
      setBlog(prev => ({
        ...prev,
        blogName: initial.blogName ?? prev.blogName,
        blogDiscription: initial.blogDiscription ?? prev.blogDiscription,
        authorName: initial.authorName ?? prev.authorName,
        metatitle: initial.metatitle ?? prev.metatitle,
        metaDiscription: initial.metaDiscription ?? prev.metaDiscription,
        createdAt: formatDateInput(initial.createdAt) || prev.createdAt,
        image: initial.image ?? prev.image
      }));
      if (!selectedFile) {
        setPreviewUrl(initial.image || "");
      }
    }
  }, [initial, isDirty]); 

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setIsDirty(true); 
    setBlog(prev => ({ ...prev, [name]: value }));
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsDirty(true);
    setSelectedFile(file);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setPreviewUrl(url);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!blog.blogName.trim() || !blog.blogDiscription.trim()) {
      setError("Title and description are required");
      return;
    }

    setLoading(true);
    try {
      if (selectedFile) {
        const form = new FormData();
        form.append("blogName", blog.blogName);
        form.append("blogDiscription", blog.blogDiscription);
        if (blog.authorName) form.append("authorName", blog.authorName);
        if (blog.metatitle) form.append("metatitle", blog.metatitle);
        if (blog.metaDiscription) form.append("metaDiscription", blog.metaDiscription);
        if (blog.createdAt) form.append("createdAt", blog.createdAt);
        form.append("image", selectedFile);

        const result = await onSuccess(form, { isFormData: true });
        if (result && result.imagePath) {
          setBlog(prev => ({ ...prev, image: result.imagePath }));
          setPreviewUrl(result.imagePath);
          setSelectedFile(null);
          if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
          }
        }
        setIsDirty(false);
        return result;
      }

      const payload = {
        blogName: blog.blogName,
        blogDiscription: blog.blogDiscription,
        authorName: blog.authorName || null,
        metatitle: blog.metatitle || null,
        metaDiscription: blog.metaDiscription || null,
        createdAt: blog.createdAt || null,
        image: blog.image || null
      };

      const result = await onSuccess(payload, { isFormData: false });
      if (result && result.imagePath) {
        setBlog(prev => ({ ...prev, image: result.imagePath }));
        setPreviewUrl(result.imagePath);
      }
      setIsDirty(false);
      return result;
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || err?.message || "Something went wrong");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return (
    <>

     <form onSubmit={handleSubmit} className="p-4 border rounded shadow-sm bg-white mb-5">
  {error && <div className="alert alert-danger mb-3">{error}</div>}

<div className="row"> 
  <div className="col-md-9">
  <div className="mb-3">
    <label className="form-label fw-bold">Title *</label>
    <input
      name="blogName"
      value={blog.blogName}
      onChange={handleChange}
      required
      className="form-control"
    />
  </div>

  <div className="row">
    <div className="col-md-6 mb-3">
      <label className="form-label fw-bold">Author</label>
      <input
        name="authorName"
        value={blog.authorName}
        onChange={handleChange}
        className="form-control"
      />
    </div>
    <div className="col-md-6 mb-3">
      <label className="form-label fw-bold">Created At</label>
      <input
        name="createdAt"
        type="date"
        value={blog.createdAt}
        onChange={handleChange}
        className="form-control"
      />
    </div>
  </div>

  <div className="mb-3">
    <label className="form-label fw-bold">Content</label>
    <Editor
      apiKey="q7fog4aktx9u43tadcuxgg7qsbcvfbp6blttpzetba62ejux"
      init={{
        height: 300,
        menubar: false,
        plugins: "code link lists",
        toolbar:
          "undo redo | bold italic | alignleft aligncenter alignright | bullist numlist | link | code"
      }}
      value={blog.blogDiscription}
      onEditorChange={(newValue) => {
        setIsDirty(true);
        setBlog((prev) => ({ ...prev, blogDiscription: newValue }));
      }}
    />
  </div>
  <div className="row">
    <div className="col-md-6 mb-3">
      <label className="form-label fw-bold">Meta Title</label>
      <input
        name="metatitle"
        value={blog.metatitle}
        onChange={handleChange}
        className="form-control"
      />
    </div>
    <div className="col-md-6 mb-3">
      <label className="form-label fw-bold">Meta Description</label>
      <input
        name="metaDiscription"
        value={blog.metaDiscription}
        onChange={handleChange}
        className="form-control"
      />
    </div>
  </div>


</div>

  <div className="col-md-3">
    <div className="form-sidebar">
    
  <div className="mb-3">
    <label className="form-label fw-bold">Image (optional)</label>
    <input
      type="file"
      accept="image/*"
      onChange={handleFile}
      className="form-control"
    />
    {previewUrl && (
      <div className="mt-2">
        <img
          src={previewUrl}
          alt="preview"
          className="img-thumbnail w-100" 
        />
      </div>
    )}
  </div>

  <div className="mt-0">
     <label className="form-label fw-bold">Status</label>
    <button type="submit" className="btn-success-green btn-secondary" disabled={loading}>
      {loading ? "Update" : "Update"}
    </button>
  </div>
    </div>
  </div>
  </div>

</form>


    </>
  );
}
