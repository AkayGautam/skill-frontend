// pages/blogs/[id]/edit.js
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import BlogForm from "../../component/BlogForm";
import axios from "axios";
import { toAbsoluteUrl } from "../../../../util/api";
import DashboardLayout from "../../DashboardLayout";
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000",
  timeout: 10000,
});

export default function EditBlog() {
  const router = useRouter();
  const { id } = router.query;

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (!id) return;

    let mounted = true;
    async function fetchOne() {
      setLoading(true);
      setFetchError(null);
      try {
        const res = await api.get(`/api/blogs/${id}`);
        if (!mounted) return;
        if (res.status === 200 && res.data && res.data.success) {
          const raw = res.data.blog || res.data.data || null;
          if (raw) {
            const withAbsoluteImage = {
              ...raw,
              image: raw.image ? toAbsoluteUrl(raw.image) : raw.image,
            };
            setBlog(withAbsoluteImage);
          } else {
            setBlog(null);
          }
        } else if (res.status === 200 && res.data && !res.data.success) {
          setFetchError(res.data.error || "Failed to fetch blog");
          setBlog(null);
        } else {
          setFetchError("Unexpected response from server");
          setBlog(null);
        }
      } catch (err) {
        if (!mounted) return;
        if (err.response) {
          const serverBody = err.response.data || {};
          if (err.response.status === 404) {
            setFetchError(serverBody.error || "Blog not found");
            setBlog(null);
          } else {
            setFetchError(serverBody.error || err.response.statusText || "Server error");
            setBlog(null);
          }
        } else {
          setFetchError(err.message || "Network error");
          setBlog(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchOne();
    return () => {
      mounted = false;
    };
  }, [id]);

  async function update(payload, opts = {}) {
    setSaving(true);
    setSaveError(null);
    try {
      let res;
      const isForm = opts.isFormData === true || (typeof FormData !== "undefined" && payload instanceof FormData);

      if (isForm) {
        res = await api.put(`/api/blogs/${id}`, payload);
      } else {
        res = await api.put(`/api/blogs/${id}`, payload);
      }

      if (res.status >= 200 && res.status < 300 && res.data && res.data.success) {

        router.push("/admin/blogs");
      } else {
        throw new Error((res.data && (res.data.error || res.data.message)) || "Failed to update");
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setSaveError(err.response.data.error || JSON.stringify(err.response.data));
      } else {
        setSaveError(err.message || "Update failed");
      }
      throw err;
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div style={{ padding: 20 }}>Loading…</div>;
  if (fetchError) return <div style={{ padding: 20, color: "red" }}>Error: {fetchError}</div>;
  if (!blog) return <div style={{ padding: 20 }}>Blog not found</div>;

  return (
    <DashboardLayout  title="Edit Blog">
  
      {saveError && <div style={{ color: "red", marginBottom: 12 }}>{saveError}</div>}

      <BlogForm
        initial={blog}
        onSuccess={update}
        disabled={saving}
        submitLabel={saving ? "Saving…" : "Save"}
      />
    </DashboardLayout>
  );
}
