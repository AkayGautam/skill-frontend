// pages/blogs/index.js
import React, { useMemo, useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../DashboardLayout";
import ProductsDemo from "../component/DataTable";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
});

export default function BlogsList() {

  async function handleDelete(id) {
    if (!confirm("Delete this blog?")) return;
    try {
      await api.delete(`/api/blogs/${id}`);  
      await fetchBlogs();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Error deleting: " + (err.response?.data?.error || err.message));
    }
  }

  function truncateHtml(html, maxWords) {
    const text = html.replace(/<[^>]+>/g, " "); 
    const words = text.trim().split(/\s+/);

    if (words.length <= maxWords) return html;
    const truncated = words.slice(0, maxWords).join(" ") + "…";
    return `<p>${truncated}</p>`;
  }

  const breadcrumbs = [
    { label: 'Blogs', href: '/admin/blogs' },
  ];

  return (
    <DashboardLayout breadcrumbs={breadcrumbs} title="Blogs">
      <ProductsDemo />
    </DashboardLayout>
  );
}
