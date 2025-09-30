// pages/admin/users/create-admin.js
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import DashboardLayout from "../DashboardLayout";

export default function CreateAdminPage() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const base =
        process.env.NEXT_PUBLIC_API_URL ||
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        "http://localhost:5000";

      const url = `${base.replace(/\/$/, "")}/api/admin/create-user`;

      const res = await axios.post(url, values, {
        withCredentials: true,
        timeout: 10000,
      });

      if (res.status === 201) {
        alert("Admin created successfully");
        router.push("/admin/users/userlist");
      } else {
        setError(res.data?.Error || "Failed to create admin");
      }
    } catch (err) {
      console.error("Create admin error:", err);
      if (err.response) setError(err.response.data?.Error || `Server ${err.response.status}`);
      else setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="container mt-4">
        <h2>Create New Admin</h2>
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} style={{ maxWidth: 500 }}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              name="name"
              type="text"
              className="form-control"
              value={values.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              name="email"
              type="email"
              className="form-control"
              value={values.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              name="password"
              type="password"
              className="form-control"
              value={values.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Admin"}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
