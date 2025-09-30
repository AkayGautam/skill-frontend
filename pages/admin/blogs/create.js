// pages/blogs/create.js
import React from "react";
import Router, { useRouter } from "next/router";
import BlogForm from "../component/BlogForm";
import axios from "axios";
import DashboardLayout from "../DashboardLayout";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
});

export default function CreateBlog() {
  const router = useRouter();

  function nudgeRepaint() {
    try {
      const el = document.querySelector('input, textarea, [contenteditable]');
      if (el) {
        el.focus();
        el.blur();
        console.log('nudgeRepaint: focused+blurred element', el);
        return;
      }
      document.body.style.transform = 'translateZ(0)';
      setTimeout(() => { document.body.style.transform = ''; }, 60);
      console.log('nudgeRepaint: used body transform fallback');
    } catch (err) {
      console.warn('nudgeRepaint failed', err);
    }
  }

  const go = async (path, { logPrefix = 'NAV', timeout = 700 } = {}) => {
    console.log(`${logPrefix}: go() ->`, path);

    if (!Router || typeof Router.push !== 'function') {
      console.warn(`${logPrefix}: Router.push not available, doing hard navigation`);
      window.location.replace(path);
      return;
    }

    const waitForRoute = () => new Promise((resolve) => {
      let resolved = false;
      const onComplete = (url) => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve({ ok: true, url });
      };
      const onError = (err, url) => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve({ ok: false, err, url });
      };
      const cleanup = () => {
        Router.events.off('routeChangeComplete', onComplete);
        Router.events.off('routeChangeError', onError);
      };
      Router.events.on('routeChangeComplete', onComplete);
      Router.events.on('routeChangeError', onError);

      setTimeout(() => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve({ ok: false, timeout: true });
      }, timeout);
    });

    try {
      console.log(`${logPrefix}: attempting Router.push(${path})`);
      Router.push(path);

      const result = await waitForRoute();
      if (result.ok) {
        console.log(`${logPrefix}: routeChangeComplete fired ->`, result.url);
        return;
      }

      console.warn(`${logPrefix}: route change did not complete`, result);

      try {
        console.log(`${logPrefix}: trying Router.replace(${path}) as fallback`);
        Router.replace(path);
        const res2 = await waitForRoute();
        if (res2.ok) {
          console.log(`${logPrefix}: Router.replace succeeded ->`, res2.url);
          return;
        }
        console.warn(`${logPrefix}: Router.replace did not complete`, res2);
      } catch (repErr) {
        console.warn(`${logPrefix}: Router.replace threw`, repErr);
      }

      console.warn(`${logPrefix}: falling back to hard reload`);
      window.location.replace(path);
      return;
    } catch (err) {
      console.error(`${logPrefix}: push attempt threw`, err);
      window.location.replace(path);
    }
  };

  async function create(payload) {
    console.log("handleCreate called with", payload);
    try {
      const res = await api.post("/api/blogs", payload);
      console.log("POST /blogs response", res && res.data);

      if (res && res.status >= 200 && res.status < 300 && res.data && res.data.success) {
        const id = res.data.insertedId;
        if (!id) {
          throw new Error("Server did not return insertedId");
        }

        nudgeRepaint();

        await go("/admin/blogs", { logPrefix: 'CREATE' });
        return id;
      } else {
        const errMsg = res?.data?.error || "Failed to create blog";
        throw new Error(errMsg);
      }
    } catch (err) {
      console.error("Create blog error:", err);
      alert("Unable to create blog: " + (err?.message || "Unknown error"));
      throw err; 
    }
  }

  const breadcrumbs = [{ label: "Blogs", href: "/blogs" }];

  const handleBackClick = (e) => {
    try {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      if (e && typeof e.stopPropagation === "function") e.stopPropagation();
    } catch (err) {
      console.warn('handleBackClick guard failed', err);
    }

    try { document.activeElement && document.activeElement.blur(); } catch (err) {  }

    //console.log('BACK BUTTON CLICKED (defensive) - initiating go("/admin/blogs")');

    nudgeRepaint();

    go("/admin/blogs", { logPrefix: 'BACKBTN' });
  };

  return (
    <DashboardLayout breadcrumbs={breadcrumbs} title="Create New Blog">
      <div style={{ padding: 20 }}>
        <div style={{ marginBottom: 12 }}>
          <button
            id="back-to-blogs-btn"
            type="button"
            onClick={handleBackClick}
            style={{ cursor: 'pointer' }}
          >
            ← Back to Blogs
          </button>
        </div>
        <BlogForm onSuccess={create} />
      </div>
    </DashboardLayout>
  );
}
