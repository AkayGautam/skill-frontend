// pages/admin/videos/index.jsx
import React, { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import LessonForm from "../component/LessonForm";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Pencil, Trash2, Plus } from "lucide-react";
import { useRouter } from "next/router";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function AdminVideosPage() {
  const router = useRouter();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showLessonForm, setShowLessonForm] = useState(false);

  useEffect(() => {
    fetchLessons();
  }, []);

  async function fetchLessons() {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/lessons`, { credentials: "include" });
      const data = await res.json();
      console.log("lessons response", res.status, data);

      // fetch videos for each lesson
      const lessonsWithVideos = await Promise.all(
        (data.lessons || []).map(async (lesson) => {
          try {
            const resVid = await fetch(`${API_URL}/api/lessons/${lesson.id}/videos`, {
              credentials: "include",
            });
            const dataVid = await resVid.json();
            return { ...lesson, videos: dataVid.videos || [] };
          } catch (err) {
            console.error("fetchVideos error", err);
            return { ...lesson, videos: [] };
          }
        })
      );

      setLessons(lessonsWithVideos);
    } catch (err) {
      console.error("fetchLessons", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(videoId) {
    if (!confirm("Delete this video?")) return;
    try {
      const res = await fetch(`${API_URL}/api/lessons/videos/${videoId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const d = await res.json();
      if (res.ok) {
        setMessage("Video deleted");
        fetchLessons(); // refresh whole lessons list with videos
      } else {
        setMessage(d.error || "Delete failed");
      }
    } catch (err) {
      console.error(err);
      setMessage("Delete failed");
    }
  }

  function onLessonCreated(newLesson) {
    fetchLessons().then(() => {
      if (newLesson?.id) {
        setMessage("Lesson created");
      }
      setShowLessonForm(false);
    });
  }

  // Flatten lessons into rows for DataTable
  const rows = lessons.flatMap((lesson) =>
    (lesson.videos || []).map((video) => ({
      ...video,
      lessonTitle: lesson.title,
    }))
  );

  return (
    <DashboardLayout>
      <div className="p-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setShowLessonForm(true)}
              className="btn-success-green"
            >
              Create Lesson
            </button>
            <button
              onClick={() => router.push("/admin/videos/create")}
              className="btn-default-auto text-center text-white rounded"
            > Create Video
            </button>
          </div>
        </div>

        {message && <div className="mb-4 text-sm text-green-700">{message}</div>}

        {loading ? (
          <div>Loading lessons & videos...</div>
        ) : (
          <DataTable
            value={rows}
            stripedRows
            paginator
            rows={10}
            responsiveLayout="scroll"
            className="p-datatable-sm"
          >
            <Column field="id" header="ID" style={{ width: "70px" }} />
            <Column field="lessonTitle" header="Lesson" />
            <Column field="title" header="Video Title" />
            <Column field="filename" header="Filename" />
            <Column
              field="duration_seconds"
              header="Duration"
              body={(rowData) => `${rowData.duration_seconds || 0}s`}
            />
            <Column
              field="video_price"
              header="Price"
              body={(rowData) => `₹${rowData.video_price}`}
            />
            <Column
              header="Actions"
              body={(rowData) => (
                <div className="flex gap-3">
                  <button
                    onClick={() => router.push(`/admin/videos/${rowData.id}`)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Edit"
                  >
                    <Pencil className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rowData.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              )}
            />
          </DataTable>
        )}

        {showLessonForm && (
          <div className="w-100 mt-6">
            <div className="bg-white p-6 rounded max-w-full">
              <LessonForm
                onClose={() => setShowLessonForm(false)}
                onCreated={onLessonCreated}
              />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
