"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router"; // ✅ useRouter for Next.js pages router
import Player from "../component/Player";
import Layout from "@/components/layout/Layout";
import Styles from "../studentStyle";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function LessonPlayerPage() {
  const router = useRouter();
  const { lessonId } = router.query; // ✅ get dynamic param from URL
  const [lesson, setLesson] = useState(null);
  const [videos, setVideos] = useState([]);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!lessonId) return;
    async function loadLessonData() {
      try {
        // Fetch lesson info
        const lRes = await fetch(`${API}/api/lessons/${lessonId}`);
        const lData = await lRes.json();
        if (lRes.ok) setLesson(lData.lesson || null);

        // Fetch lesson videos
        const vRes = await fetch(`${API}/api/lessons/${lessonId}/videos`);
        const vData = await vRes.json();
        if (vRes.ok && Array.isArray(vData.videos)) {
          setVideos(vData.videos);
          setSelectedLecture(vData.videos[0]);
        }
      } catch (err) {
        console.error("Lesson load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadLessonData();
  }, [lessonId]);

  if (loading) return <div className="text-center py-5">Loading lesson...</div>;
  if (!lesson) return <div className="text-center py-5">Lesson not found</div>;

  return (
    <Layout headerStyle={4} footerStyle={1}>
      <Styles>
        <div className="container py-5">
          <h3 className="mb-4">{lesson.title}</h3>

          {/* Video Player */}
          {selectedLecture ? (
            <Player
              selectedLecture={selectedLecture}
              playerType="html5"
              isCoursePaid={true}
            />
          ) : (
            <p>No videos found for this lesson.</p>
          )}

          {/* List of videos for this lesson */}
          <div className="mt-4">
            <h5 className="mb-3">Videos in this Lesson</h5>
            <ul className="list-group">
              {videos.map((v) => (
                <li
                  key={v.id}
                  className={`list-group-item ${selectedLecture?.id === v.id ? "active" : ""}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedLecture(v)}
                >
                  {v.title || "Untitled Video"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Styles>
    </Layout>
  );
}
