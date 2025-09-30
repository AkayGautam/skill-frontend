import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import LogoutButton from "./ui/logout";
 

export default function TopBar() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    try {
      await  fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
        method: "POST",
        credentials: "include",
      });
      router.push("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  }

  if (!user) return null;

  return (
    <div className="bg-black text-white d-flex justify-content-between align-items-center px-2">
      <span>Welcome, {user.name || "User"} 👋</span>
        <LogoutButton />
    </div>
  );
}
