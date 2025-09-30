import { useEffect, useState } from "react";
import Link from "next/link";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import DashboardLayout from "../DashboardLayout";

export default function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all courses
  const fetchCourses = () => {
    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses`)
      .then((res) => res.json())
      .then((data) => {
        setCourses(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading courses:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Delete course
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses/${id}`, {
      method: "DELETE",
    });
    fetchCourses(); // refresh list
  };

  // Action buttons column
const actionBodyTemplate = (rowData) => (
    <div className="flex gap-2">
      <Link target="_blank" href={`/course/${rowData.slug}`}>
        <Button icon="pi pi-eye" size="small" severity="info" tooltip="View" />
      </Link>
      <Link href={`/admin/courses/${rowData.id}/edit`}>
        <Button icon="pi pi-pencil" size="small" severity="warning" tooltip="Edit" />
      </Link>
      
      <Link href={`/admin/courses/${rowData.slug ?? rowData.id}/curriculum`}>
        <Button
          icon="pi pi-book"
          size="small"
          severity="secondary"
          tooltip="Curriculum"
        />
      </Link>
      <Button
        icon="pi pi-trash"
        size="small"
        severity="danger"
        tooltip="Delete"
        onClick={() => handleDelete(rowData.id)}
      />
    </div>
  );

  return (
    <DashboardLayout>
        <div> 
      <div className="d-block mb-4"> 
        <Link href="/admin/courses/create">
          <Button label="Create Course" icon="pi pi-plus" />
        </Link>
      </div>

      <DataTable
        value={courses}
        paginator
        rows={10}
        loading={loading}
        responsiveLayout="scroll"
        emptyMessage="No courses found"
        stripedRows
      >
        <Column field="id" header="ID" sortable style={{ width: "80px" }} />
        <Column field="title" header="Title" sortable />
        <Column
          field="price"
          header="Price"
          sortable
          body={(row) => `₹${row.price}`}
        /> 
         <Column field="level" header="Level" sortable />
         <Column field="updated_at" header="Last Update at" sortable />
        <Column field="status" header="Status" sortable />
        <Column header="Actions" body={actionBodyTemplate} style={{ width: "200px" }} />
      </DataTable>
      </div>
    </DashboardLayout>
  );
} 