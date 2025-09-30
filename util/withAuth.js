// utils/withAuth.js
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";

export default function withAuth(WrappedComponent, allowedRoles = []) {
  return function GuardedComponent(props) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
      async function checkAuth() {
        try {
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
            { withCredentials: true }
          );

          if (res.data?.authenticated) {
            const u = res.data.user;

            // ✅ Check if user has one of the allowed roles
            if (allowedRoles.includes(u.role)) {
              setUser(u);
            } else {
              // ❌ Not allowed → redirect home
              router.replace("/login");
            }
          } else {
            router.replace("/login");
          }
        } catch (err) {
          console.error("Auth check failed:", err);
          router.replace("/login");
        } finally {
          setLoading(false);
        }
      }

      checkAuth();
    }, [router]);

    if (loading) return <p>Loading...</p>;
    if (!user) return null; // while redirecting

    return <WrappedComponent {...props} user={user} />;
  };
}
