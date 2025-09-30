// pages/admin/videos/[id].jsx
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import VideoForm from "../component/VideoForm";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function EditVideoPage() {
  const router = useRouter();
  const { id } = router.query; // videoId from URL
  const [video, setVideo] = useState(null);
  const [lessons, setLessons] = useState([]);

  useEffect(() => {
    if (id) {
      fetchVideo();
      fetchLessons();
    }
  }, [id]);

async function fetchVideo() {
  try {
    const res = await fetch(`${API_URL}/api/lessons/videos/${id}`, {
      credentials: "include",
    });
    const data = await res.json();
    if (res.ok) setVideo(data.video);
    else console.error("Video not found", data);
  } catch (err) {
    console.error("fetchVideo error", err);
  }
}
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
        {video ? (
          <VideoForm
            lessons={lessons}
            initialData={video}
            defaultLessonId={video.lesson_id}
            onClose={() => router.push("/admin/videos")}
            onCreated={() => router.push("/admin/videos")}
          />
        ) : (
          <p>Loading...</p>
        )}
      </div>
    </DashboardLayout>
  );
}
