// pages/admin/lessons/[id].jsx
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import DashboardLayout from "../DashboardLayout";
import LessonForm from "../component/LessonForm";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export default function EditLessonPage() {
  const router = useRouter();
  const { id } = router.query;
  const [lesson, setLesson] = useState(null);

  useEffect(() => {
    if (id) fetchLesson(id);
  }, [id]);

  async function fetchLesson(lessonId) {
    try {
      const res = await fetch(`${API_URL}/api/lessons/${lessonId}`, {
        credentials: "include",
      });
      const data = await res.json();
      setLesson(data.lesson || null);
    } catch (err) {
      console.error("fetchLesson", err);
    }
  }

  if (!lesson) return <DashboardLayout><div className="p-6">Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="p-2"> 
        <LessonForm initialData={lesson} />
      </div>
    </DashboardLayout>
  );
}
