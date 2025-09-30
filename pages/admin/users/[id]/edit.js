// pages/admin/users/[id]/edit.js
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import DashboardLayout from "../../DashboardLayout";

const ROLE_OPTIONS = [
  { value: "user", label: "User" },
  { value: "editor", label: "Editor" },
];

export default function EditUserPage({ userFromServer, fetchError }) {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [role, setRole] = useState("user");
  const [initialRole, setInitialRole] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (userFromServer) {
      setValues({
        name: userFromServer.name ?? "",
        email: userFromServer.email ?? "",
        password: ""
      });
      const r = userFromServer.role ?? "user";
      setRole(r === "editor" ? "editor" : "user"); // normalize: only editor or user here
      setInitialRole(r === "editor" ? "editor" : "user");
    }
  }, [userFromServer]);

  if (fetchError) {
    return (
      <main style={{ padding: 24 }}>
        <h1>Edit user</h1>
        <p style={{ color: "red" }}>{fetchError}</p>
        <button onClick={() => router.push("/admin/users/userlist")}>Back</button>
      </main>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userFromServer || !userFromServer.id) {
      alert("Missing user id");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = { name: values.name, email: values.email };
      if (values.password) payload.password = values.password;

      const base =
        process.env.NEXT_PUBLIC_API_URL ||
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        "http://localhost:5000";

      // 1) Update basic user fields (name/email/password)
      const putUrl = `${base.replace(/\/$/, "")}/api/users/${encodeURIComponent(userFromServer.id)}`;
      const putRes = await axios.put(putUrl, payload, { withCredentials: true, timeout: 15000 });

      if (!(putRes.status >= 200 && putRes.status < 300)) {
        throw new Error(`Update failed (${putRes.status})`);
      }

      // 2) If role changed and is allowed (editor/user), call role-change endpoint
      const newRole = role === "editor" ? "editor" : "user"; // normalize
      if (initialRole !== newRole) {
        const roleUrl = `${base.replace(/\/$/, "")}/api/users/${encodeURIComponent(userFromServer.id)}/role`;
        // call the admin-only endpoint (server should verify requester is admin)
        const roleRes = await axios.post(roleUrl, { role: newRole }, { withCredentials: true, timeout: 15000 });

        if (!(roleRes.status >= 200 && roleRes.status < 300)) {
          throw new Error(`Role update failed (${roleRes.status})`);
        }
      }

      // success -> go back to user list
      router.push("/admin/users/userlist");
    } catch (err) {
      console.error("Edit user error:", err);
      if (err.response) {
        alert(`Server ${err.response.status}: ${JSON.stringify(err.response.data)}`);
      } else {
        alert(err.message || "Request error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="p-4 border rounded shadow-sm bg-white" style={{ maxWidth: 640 }}>
        <h2 className="mb-4">Edit User</h2>

        <div className="mb-3">
          <label htmlFor="name" className="form-label fw-bold">Name</label>
          <input
            id="name"
            type="text"
            className="form-control"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="email" className="form-label fw-bold">Email</label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={values.email}
            onChange={(e) => setValues({ ...values, email: e.target.value })}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label fw-bold">
            Password <span className="text-muted">(leave blank to keep current)</span>
          </label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={values.password}
            onChange={(e) => setValues({ ...values, password: e.target.value })}
          />
        </div>

        {/* Role selector: only user & editor */}
        <div className="mb-3">
          <label htmlFor="role" className="form-label fw-bold">Role</label>
          <select
            id="role"
            className="form-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {ROLE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <div className="form-text">Only "user" and "editor" may be assigned here. Admin role is not available.</div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => router.push("/admin/users/userlist")}>
            Cancel
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

/** getServerSideProps works only in Pages Router */
export async function getServerSideProps(context) {
  const { id } = context.params ?? {};
  if (!id) return { props: { fetchError: "Missing id", userFromServer: null } };

  try {
    const base =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:5000";

    const res = await fetch(`${base.replace(/\/$/, "")}/api/users/${encodeURIComponent(id)}`);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { props: { fetchError: `Server ${res.status}: ${text}`, userFromServer: null } };
    }
    const data = await res.json();

    let user = null;
    if (!data) user = null;
    else if (Array.isArray(data)) user = data[0] ?? null;
    else if (data.user) user = data.user;
    else if (Array.isArray(data.users)) user = data.users[0] ?? null;
    else if (data.data) user = data.data;
    else user = data;

    if (user) {
      user = {
        id: user.id ?? user._id ?? user.userId ?? id,
        name: user.name ?? user.username ?? "",
        email: user.email ?? user.emailAddress ?? "",
        role: user.role ?? "user",
        ...user
      };
    }
    return { props: { userFromServer: user, fetchError: null } };
  } catch (err) {
    return { props: { fetchError: err.message ?? "Fetch error", userFromServer: null } };
  }
}
