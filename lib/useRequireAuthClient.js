// lib/useRequireAuthClient.js
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

export default function useRequireAuthClient(opts = { redirectTo: '/login' }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        const res = await axios.get('/api/auth/me', { timeout: 5000 });
        if (res?.data?.authenticated) {
          if (mounted) {
            setUser(res.data.user ?? null);
            setLoading(false);
          }
        } else {
          if (mounted) {
            setLoading(false);
            router.replace(opts.redirectTo);
          }
        }
      } catch (err) {
        // treat as not authenticated on error
        if (mounted) {
          setLoading(false);
          router.replace(opts.redirectTo);
        }
      }
    }
    check();
    return () => { mounted = false; };
  }, [router, opts.redirectTo]);

  return { user, loading };
}
