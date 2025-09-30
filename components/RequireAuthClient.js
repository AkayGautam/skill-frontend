'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function RequireAuthClient({ children }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) {
          router.replace('/login');
          return;
        }

      } catch (err) {
        router.replace('/login');
        return;
      } finally {
        setChecked(true);
      }
    };
    check();
  }, [router]);

  if (!checked) {
    return <div>Checking authentication…</div>;
  }

  return children;
}
