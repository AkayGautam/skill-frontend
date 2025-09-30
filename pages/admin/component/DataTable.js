// components/ProductsDemo.jsx
import React, { useState, useRef, useMemo, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Toolbar } from "primereact/toolbar";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Tag } from "primereact/tag";
import Link from "next/link";
import Router from "next/router";
import { toAbsoluteUrl } from "../../../util/api";
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
});

export default function ProductsDemo() {

  const [blogs, setBlogs] = useState([]);
  const [selectedBlogs, setSelectedBlogs] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchBlogs() {
    setLoading(true);
    try {
      const { data } = await api.get("/api/blogs");
      if (data.success) setBlogs(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBlogs();
  }, []);

  function truncateHtml(html, maxWords) {
    const text = html.replace(/<[^>]+>/g, " ");
    const words = text.trim().split(/\s+/);

    if (words.length <= maxWords) return html;
    const truncated = words.slice(0, maxWords).join(" ") + "…";
    return `<p>${truncated}</p>`;
  }

  const [globalFilter, setGlobalFilter] = useState("");
  const dt = useRef(null);
 
  const leftToolbarTemplate = () => (
    <div className="flex gap-2">
      <Link href="/admin/blogs/create" className="p-button text-white">
        Create New Blog
      </Link>

    </div>
  );

  const rightToolbarTemplate = () => (
    <div className="flex items-center gap-2">
      <span className="p-input-icon-left">
        {/* <i className="pi pi-search" /> */}
        <InputText placeholder="Search..." value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} />
      </span>
    </div>
  );

  // body templates
  const imageBodyTemplate = (rowData) => (
    <img src={`${process.env.NEXT_PUBLIC_API_URL}${rowData.image}`} alt={rowData.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />
  );

  async function handleDelete(id) {
    if (!confirm("Delete this blog?")) return;
    try {
      await api.delete(`/api/blogs/${id}`);   // <-- use /blogs not /admin/blogs
      await fetchBlogs();
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Error deleting: " + (err.response?.data?.error || err.message));
    }
  }


  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex gap-2">
        <Link href={`/admin/blogs/${rowData.id}/edit`}>
          <Button icon="pi pi-pencil" className="p-button-sm p-button-text" />
        </Link>
        <Button icon="pi pi-trash" className="p-button-sm p-button-text p-button-danger" onClick={() => handleDelete(rowData.id ?? rowData.blogId ?? rowData.blog_id)} />
      </div>
    );
  };

  // header for DataTable
  const header = useMemo(() => (
    <div className="flex items-center justify-between">
      {/* <div className="text-sm text-gray-600">Total: {blogs.length}</div> */}
    </div>
  ), [blogs.length]);

  const imgUrl = toAbsoluteUrl(blogs.image);

  return (
    <div className="card-table">
      <Toolbar className="mb-4" left={leftToolbarTemplate} right={rightToolbarTemplate}></Toolbar>
      <DataTable
        ref={dt}
        value={blogs}
        selection={selectedBlogs}
        onSelectionChange={(e) => setSelectedBlogs(e.value)}
        dataKey="id"
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} products"
        globalFilter={globalFilter}
        header={header}
        responsiveLayout="scroll"
        className="p-datatable-gridlines">
        <Column selectionMode="multiple" exportable={false} style={{ width: '3rem' }}></Column>
        <Column field="id" header="Code" sortable style={{ minWidth: '12rem' }}></Column>
        <Column field="blogName" header="Name" sortable style={{ minWidth: '16rem' }}></Column>
        <Column field={imgUrl
          ? <img src={`${baseURL}${imgUrl}`} alt="img" style={{ maxWidth: 220, maxHeight: 140 }} />
          : null
        } header="Image" body={imageBodyTemplate} style={{ minWidth: '8rem' }}></Column>
        <Column field="category" header="Category" sortable style={{ minWidth: '10rem' }}></Column>
        <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '12rem' }}></Column>
      </DataTable>
    </div>
  );
}
