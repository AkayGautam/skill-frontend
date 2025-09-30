// pages/admin/blogs/[id]/index.js
import { useEffect } from "react";
import { useRouter } from "next/router";

export default function BlogIdRedirect() {
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (id) {
      router.replace(`/admin/blogs/${id}/edit`);
    }
  }, [id, router]);

  return <p>Redirecting to edit page…</p>;
}
