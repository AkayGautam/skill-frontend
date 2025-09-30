// pages/admin/videos/create.jsx
import DashboardLayout from "../DashboardLayout";
import VideoForm from "../component/VideoForm";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function CreateVideoPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    fetchLessons();
  }, []);

  async function fetchLessons() {
    try {
      const res = await fetch(`${API_URL}/api/lessons`, { credentials: "include" });
      const data = await res.json();
      setLessons(data.lessons || []);
    } catch (err) {
      console.error("fetchLessons error", err);
    }
  }

  return (
    <DashboardLayout>
      <div className="p-2"> 
        <VideoForm
          lessons={lessons}
          onClose={() => router.push("/admin/videos")}
          onCreated={() => router.push("/admin/videos")}
        />
      </div>
    </DashboardLayout>
  );
}
