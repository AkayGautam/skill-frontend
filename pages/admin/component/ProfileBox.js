// components/ProfileBox.js
import { useEffect, useState } from "react";
import axios from "axios";

export default function ProfileBox() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          { withCredentials: true }
        );
        if (res.data?.authenticated) {
          setUser(res.data.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to fetch /api/auth/me", err);
        setUser(null);
      }
    }
    fetchUser();
  }, []);

  if (!user) return <p>Not logged in</p>;
  return <b>Welcome, {user.name}</b>;
}
