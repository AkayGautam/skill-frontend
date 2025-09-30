// pages/admin/courses/[id]/view.js
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Button } from "primereact/button";

export default function ViewCourse() {
  const router = useRouter();
  const { id } = router.query;
  const [course, setCourse] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    // 1) Try to fetch by id (public route)
    const byIdUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/public/courses/id/${id}`;

    // 2) Optionally, you can fetch by slug instead. Here we try by id first.
    fetch(byIdUrl)
      .then((res) => {
        if (res.status === 404) {
          setNotFound(true);
          setLoading(false);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) {
          setCourse(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("ViewCourse fetch error:", err);
        setNotFound(true);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p className="p-4">Loading...</p>;
  if (notFound) return <h1 className="p-6">❌ Course not available</h1>;
  if (!course) return null;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">{course.title}</h1>
        <Link href="/admin/courses">
          <Button label="Back to Courses" icon="pi pi-arrow-left" />
        </Link>
      </div>

      <div className="space-y-4">
        <p><strong>Status:</strong> {course.status}</p>
        <p><strong>Price:</strong> ₹{course.price}</p>
        <p><strong>Short Description:</strong> {course.short_description}</p>
        <p><strong>Description:</strong> {course.description}</p>
        {course.thumbnail && (
          <img src={course.thumbnail} alt={course.title} style={{ maxWidth: "300px", borderRadius: 8 }} />
        )}
      </div>
    </div>
  );
}
