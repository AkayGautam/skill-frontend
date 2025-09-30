// pages/admin/users/userlist.js
'use client';

import React, { useEffect, useState, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import DashboardLayout from '../DashboardLayout';
import Link from 'next/link';
import { useRouter } from "next/navigation";
import axios from "axios";
import { Toolbar } from "primereact/toolbar";

export default function UserList(rowData) {
  const [users, setUsers] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const dt = useRef(null);

const id = rowData.id ?? rowData._id ?? rowData.userId;

 const router = useRouter();


  console.log("Users : ", users)
  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users");
        console.log("Fetch response status:", res.status, res.statusText);
        const data = await res.json().catch((e) => {
          console.error("Failed to parse JSON:", e);
          return null;
        });
        console.log("Response body:", data);
        if (!res.ok) {
          console.error("HTTP error:", res.status);
          setIsError(true);
          return;
        }

        if (Array.isArray(data)) {
          if (mounted) setUsers(data);
        } else if (
          data &&
          (data.users && Array.isArray(data.users))
        ) {
          if (mounted) setUsers(data.users);
        } else {
          console.error("Unexpected data shape. Expected array or { users: [...] }");
          setIsError(true);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
        setIsError(true);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    fetchUsers();

    return () => {
      mounted = false;
    };
  }, []);

  const handleDelete = async (id) => {
  if (!confirm("Are you sure you want to delete this user?")) return;

  try {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const url = `${base.replace(/\/$/, "")}/api/users/${encodeURIComponent(id)}`;

    const res = await axios.delete(url, { withCredentials: true });

    if (res.status === 200) {
      alert(res.data?.Message || "User deleted");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } else {
      alert(res.data?.Error || `Delete failed (status ${res.status})`);
    }
  } catch (err) {
    console.error("Delete error:", err);
    alert(err.response?.data?.Error || err.message || "Error deleting user");
  }
};

  const header = (
    <div className="d-flex justify-content-between align-items-center">
      <Link href="/admin/users/create">
        <Button label="New User" icon="pi pi-plus" />
      </Link>

      <span className="p-input-icon-left">
        {/* <i className="pi pi-search" /> */}
        <InputText
          type="search"
          onInput={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search..."
        />
      </span>

    </div>
  );

  const actionBodyTemplate = (rowData) => {
    return (
      <div className="flex gap-2">

       <div style={{ display: "flex", gap: 8 }}>
     <Button
  icon="pi pi-pencil"
  className="p-button-sm p-button-text"
  onClick={(e) => {
    e.stopPropagation();
    console.log("rowData:", rowData);
    const id = rowData.id ?? rowData._id ?? rowData.userId;
    const path = `/admin/users/${encodeURIComponent(id)}/edit`;
    console.log("Navigating to:", path, "router:", router?.pathname ?? "(no router.path)");

    try {
      router.push(path);  
    } catch (err) {
      console.error("router.push error:", err);
    }
  }}
/>
    <Button
      icon="pi pi-trash"
      className="p-button-sm p-button-text p-button-danger"
      onClick={(e) => {
        e.stopPropagation();
        handleDelete(rowData.id);
      }}
    />
    </div>
      </div>
    );
  };


  
    const leftToolbarTemplate = () => (
      <div className="flex gap-2">
        <Link href="/admin/blogs/create" className="p-button text-white">
          Create New User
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


  const breadcrumbs = [{ label: "Users", href: "/admin/users/userlist" }];


  return (
    <DashboardLayout breadcrumbs={breadcrumbs} title="All Users">
      <div>
       <Toolbar className="mb-4" left={leftToolbarTemplate} right={rightToolbarTemplate}></Toolbar>
    
      <DataTable
        ref={dt}
        value={users || []}
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 20]}
        globalFilter={globalFilter}
        header={<div>Users</div>}
        emptyMessage="No users found."
        responsiveLayout="scroll"
        showGridlines
        stripedRows
      > 
        <Column field="id" header="ID" sortable style={{ width: "6rem" }} /> 
        <Column field="name" header="Name" sortable />
        <Column field="email" header="Email" sortable />
        <Column field="role" header="Role" sortable />
        <Column header="Actions" body={actionBodyTemplate} exportable={false} style={{ width: "10rem" }} />
      </DataTable>
      </div>
    </DashboardLayout>
  );
}
