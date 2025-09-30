// pages/admin/categories/index.jsx
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import DashboardLayout from "../DashboardLayout";
import Link from "next/link";

import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Toolbar } from "primereact/toolbar";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";

export default function CategoryIndex() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [counts, setCounts] = useState({});  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const dt = useRef(null);

  const API = process.env.NEXT_PUBLIC_API_URL || "";

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/categories`);
      if (!res.ok) throw new Error("Failed to load categories");
      const cats = await res.json();
      setCategories(cats);

      // Compute counts by fetching public courses (if returns category_id)
      try {
        const coursesRes = await fetch(`${API}/api/public/courses`);
        if (coursesRes.ok) {
          const allCourses = await coursesRes.json();
          const map = {};
          for (const c of allCourses) {
            const cid = c.category_id ?? c.category_id;
            if (!cid) continue;
            map[cid] = (map[cid] || 0) + 1;
          }
          setCounts(map);
        }
      } catch (err) {
        console.warn("Could not compute course counts:", err);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Error loading");
    } finally {
      setLoading(false);
    }
  }

  const confirmDelete = (cat) => {
    confirmDialog({
      message: `Are you sure you want to delete category "${cat.name}"?`,
      header: "Confirm Delete",
      icon: "pi pi-exclamation-triangle",
      accept: () => doDelete(cat.id),
    });
  };

  async function doDelete(id) {
    try {
      const res = await fetch(`${API}/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      // Refresh list
      await load();
    } catch (err) {
      alert("Delete failed: " + (err.message || ""));
    }
  }

  // Action buttons for each row
  const actionBodyTemplate = (rowData) => {
    return (
      <div style={{ display: "flex", gap: 8 }}>
        <Button
          type="button"
          icon="pi pi-pencil"
          className="p-button-sm p-button-outlined"
          onClick={() => router.push(`/admin/categories/edit/${rowData.id}`)}
          aria-label={`Edit ${rowData.name}`}
        />
        <Button
          type="button"
          icon="pi pi-trash"
          className="p-button-sm p-button-danger"
          onClick={() => confirmDelete(rowData)}
          aria-label={`Delete ${rowData.name}`}
        />
      </div>
    );
  };

  const countBodyTemplate = (rowData) => {
    return counts[rowData.id] ?? "—";
  };

  const leftToolbarTemplate = () => {
    return (
      <div className="flex align-items-center gap-2">
        <Link href="/admin/categories/create" className="">
          <Button label="Create Category" icon="pi pi-plus" />
        </Link>
      </div>
    );
  };

  const rightToolbarTemplate = () => {
    return (
      <div>
        <span className="p-input-icon-left"> 
          <InputText
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search categories..."
          />
        </span>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="custom-container">
      
        <ConfirmDialog />

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="card">
          <Toolbar left={leftToolbarTemplate} right={rightToolbarTemplate} />

          <div className="card-body">
            <DataTable
              ref={dt}
              value={categories}
              paginator
              rows={10}
              rowsPerPageOptions={[5, 10, 25]}
              paginatorTemplate="PrevPageLink CurrentPageReport NextPageLink RowsPerPageDropdown"
              currentPageReportTemplate="Showing {first} to {last} of {totalRecords}"
              sortField="name"
              sortOrder={1}
              removableSort
              emptyMessage="No categories found."
              loading={loading}
              globalFilter={globalFilter}
              responsiveLayout="scroll"
            >
              <Column field="id" header="#" style={{ width: "60px" }} />
              <Column field="name" header="Name" sortable />
              <Column field="slug" header="Slug" />
              <Column header="Courses" body={countBodyTemplate} style={{ width: "120px" }} />
              <Column header="Actions" body={actionBodyTemplate} style={{ width: "140px" }} />
            </DataTable>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
