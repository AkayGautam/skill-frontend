// pages/admin/lessons/index.jsx
import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "../DashboardLayout";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export default function AdminLessonsPage() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLessons();
  }, []);

  async function fetchLessons() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/lessons`, {
        credentials: "include",
      });
      const data = await res.json();
      setLessons(data.lessons || []);
    } catch (err) {
      console.error("fetchLessons", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this lesson?")) return;
    try {
      const res = await fetch(`${API_URL}/api/lessons/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        fetchLessons();
      }
    } catch (err) {
      console.error("delete lesson", err);
    }
  }

  return (
    <DashboardLayout>
      <div className="p-2">
        <div className="flex justify-between mb-4"> 
          <Link href="/admin/lessons/create">
            <button className="btn-success-green text-white">
              Create New Lesson
            </button>
          </Link>
        </div>

        <DataTable value={lessons} loading={loading} paginator rows={10}>
          <Column field="id" header="ID" />
          <Column field="title" header="Title" />
          <Column field="slug" header="Slug" />
          <Column field="course_id" header="Course" />
          <Column field="position" header="Position" />
          <Column
            header="Actions"
            body={(row) => (
              <div className="flex gap-2">
                <Link href={`/admin/lessons/${row.id}`}>
               <Button icon="pi pi-pencil" size="small" severity="warning" tooltip="Edit" />
                </Link>
                    <Button
        icon="pi pi-trash"
        size="small"
        severity="danger"
        tooltip="Delete"
       onClick={() => handleDelete(row.id)}
      />

              </div>
            )}
          />
        </DataTable>
      </div>
    </DashboardLayout>
  );
}
