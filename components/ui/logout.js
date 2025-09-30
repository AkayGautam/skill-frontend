// components/LogoutButton.js
import axios from "axios";
import { useRouter } from "next/router";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || ""; // set in .env.local
      const url = `${apiBase}/api/auth/logout`;

      const res = await axios.post(
        url,
        {}, // empty body
        { withCredentials: true, timeout: 10000 } // important: send cookies
      );

      if (res?.data?.Status === "Success") {
        // clear client-side state
        try { localStorage.removeItem("user"); } catch (e) {}
        // redirect
        router.push("/login");
        return;
      }

      // Unexpected but not an exception
      console.warn("Logout unexpected response:", res.status, res.data);
      alert("Logout failed (unexpected server response). Check console for details.");
    } catch (err) {
      console.error("Logout failed:", err);

      // Better messages for common cases
      if (err.response) {
        // server returned non-2xx
        const status = err.response.status;
        const data = err.response.data;
        alert(data?.Error || `Logout failed: server returned ${status}`);
      } else if (err.request) {
        // request made but no response
        alert("No response from server. Check backend, CORS and that server is running.");
      } else {
        alert("Logout error: " + err.message);
      }
    }
  };

  return (
    <button type="button" onClick={handleLogout}>
      Logout
    </button>
  );
}
