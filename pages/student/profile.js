"use client";

import React, { useEffect, useState, Fragment } from "react";
import Head from "next/head";
import RequireAuthClient from "@/components/RequireAuthClient";
import Styles from "./studentStyle";
import Layout from "@/components/layout/Layout";
import Banner2 from "@/components/sections/Banner2";
import Link from "next/link";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

const parseDurationString = (str) => {
  if (!str) return 0;
  const parts = String(str).split(":").map((p) => Number(p) || 0);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(parts[0]) || 0;
};

const StudentProfile = () => {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [me, setMe] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [savedTime, setSavedTime] = useState(0);
  const [recentVideos, setRecentVideos] = useState([]);

  const formatTime = (seconds = 0) => {
    const s = Math.floor(Number(seconds) || 0);
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    if (hh > 0)
      return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(
        ss
      ).padStart(2, "0")}`;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  };

  const loadSaved = (lectureId) => {
    if (!lectureId) return 0;
    try {
      const meta = localStorage.getItem(`resume_meta_${lectureId}`);
      if (meta) {
        const parsed = JSON.parse(meta);
        return parsed.seconds || 0;
      }
      return Number(localStorage.getItem(`resume_${lectureId}`) || 0);
    } catch {
      return 0;
    }
  };

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const meRes = await fetch(`${API}/api/auth/me`, { credentials: "include" });
        const meData = await meRes.json();
        if (meRes.ok) setMe(meData.user || meData);

        const cRes = await fetch(`${API}/api/public/courses`);
        const cData = await cRes.json();
        const courseList = Array.isArray(cData) ? cData : cData.courses || [];
        setCourses(courseList);

        try {
          const rRes = await fetch(`${API}/api/users/recent-videos`, {
            credentials: "include",
          });
          const rData = await rRes.json();
          if (rRes.ok && Array.isArray(rData.recent)) {
            const normalized = rData.recent.slice(0, 3).map((rv) => {
              const thumbRaw = rv.thumbnail || rv.thumb || null;
              const videoRaw = rv.video_url || rv.video || null;
              const thumb = thumbRaw
                ? thumbRaw.startsWith("http")
                  ? thumbRaw
                  : `${API}${thumbRaw.startsWith("/") ? "" : "/"}${thumbRaw}`
                : null;
              const video_url = videoRaw
                ? videoRaw.startsWith("http")
                  ? videoRaw
                  : `${API}${videoRaw.startsWith("/") ? "" : "/"}${videoRaw}`
                : null;
              return { ...rv, thumbnail: thumb, video_url };
            });
            setRecentVideos(normalized);
          } else {
            setRecentVideos([]);
          }
        } catch (e) {
          console.warn("Could not load recent videos:", e);
          setRecentVideos([]);
        }

        let candidateCourse = courseList[0];
        if (candidateCourse) {
          const normalizeLecture = (l, idx) => {
            const durationSeconds = l.durationSeconds
              ? Number(l.durationSeconds)
              : l.duration
              ? parseDurationString(l.duration)
              : l.length
              ? parseDurationString(l.length)
              : 0;
            return {
              id: l.id ?? `lec-${idx}`,
              title: l.title ?? l.name ?? `Lecture ${idx + 1}`,
              duration: l.duration ?? l.length ?? null,
              durationSeconds,
              video_url:
                l.video_url ||
                l.video ||
                (l.vimeo_id
                  ? `https://player.vimeo.com/video/${l.vimeo_id}?title=0&byline=0&portrait=0`
                  : null) ||
                (l.youtube_id ? `https://www.youtube.com/embed/${l.youtube_id}` : null) ||
                null,
              thumbnail: l.thumbnail || l.thumb || null,
            };
          };

          const rawSections =
            candidateCourse.sections ||
            candidateCourse.chapters ||
            candidateCourse.modules ||
            candidateCourse.curriculum ||
            [];

          const extractedSections = rawSections
            .map((sec, sIdx) => {
              const rawLectures =
                sec.lessons || sec.lectures || sec.items || sec.content || [];
              const lectures = Array.isArray(rawLectures)
                ? rawLectures
                    .map((l, i) => normalizeLecture(l, `${sIdx}-${i}`))
                    .filter((x) => x.video_url)
                : [];
              return {
                id: sec.id ?? `sec-${sIdx}`,
                title: sec.title ?? sec.name ?? `Section ${sIdx + 1}`,
                lectures,
              };
            })
            .filter((sec) => sec.lectures.length);

          setSections(extractedSections);
        }
      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const onSelectLecture = (lecture, seconds) => {
    if (!lecture) return;
    setSelectedLecture(lecture);
    setSavedTime(seconds);
    setTimeout(() => {
      const video = document.querySelector("video");
      if (video && seconds > 0) {
        video.currentTime = seconds;
      }
    }, 800);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <RequireAuthClient>
      <Fragment>
        <Head>
          <title>Student Profile</title>
          <style>{`
            .profile-img { width:150px;height:150px;object-fit:cover;border-radius:50%;border:4px solid #fff;box-shadow:0 0 10px rgba(0,0,0,0.2); }
          `}</style>
        </Head>

        <Styles>
          <Layout headerStyle={4} footerStyle={1}>
            <Banner2 />
            
            <div className="container py-4" style={{ marginTop: "30px" }}>
              <h3 className="mb-3">Let's start learning</h3>

              {recentVideos.length > 0 ? (
                <div className="row g-3">
                  {recentVideos.map((vid) => (
                   
 
            <div className="col-md-4 col-sm-12" key={vid.video_id}>
                <div className="course-card">
                    <div className="row g-0 course-card-content-wrapper">
                       <div className="col-5 video-section"> 
                        <img
                              src={vid.thumbnail || "https://educationworld.in/wp-content/uploads/2020/08/Shoolini-University-SM.jpg"}
                              alt={vid.video_title}
                              className="img-fluid w-100"
                              style={{
                                objectFit: "cover",
                                height: "100%",
                                transition: "transform 0.3s ease",
                              }}
                              onMouseOver={(e) =>
                                (e.currentTarget.style.transform = "scale(1.05)")
                              }
                              onMouseOut={(e) =>
                                (e.currentTarget.style.transform = "scale(1)")
                              }
                            />
                            <div className="play-button">
                              <Link
                            href={`/student/courses?course=${vid.course_id}&video=${vid.video_id}`}
                            className="d-block"
                          >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-play-fill" viewBox="0 0 16 16">
                                    <path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393z"/>
                                </svg>
                                </Link>
                            </div>
                        </div>
                        <div className="col-7 text-section"> <h5>{vid.video_title}</h5>
                            <p className="lecture-title">{vid.course_title}</p>
                            <div className="lecture-info">
                                  <Link
                            href={`/student/courses?course=${vid.course_id}&video=${vid.video_id}`}
                            className="text-primary fw-semibold small"
                          >
                            Continue Learning →
                          </Link>
                            </div>
                        </div>
                    </div>
                    <div className="progress-bar-container">
                        <div className="progress-bar-custom"></div>
                    </div>
                </div>
            </div> 

                  ))}
                </div>
              ) : (
                <p className="text-muted">No recently watched videos yet.</p>
              )}
            </div>

            <div className="container py-4">
              <h3 className="mb-3">Courses Recommended for you</h3>
              {courses.length > 0 ? (
                <div className="row g-3">
                  {courses.slice(0, 3).map((course) => (
                    <div className="col-md-4" key={course.id}>
                      <div className="card border-0 shadow-sm h-100">
                        <div className="ratio ratio-16x9">
                         <Link href={`/courses/${course.slug || course.id}`}> <img
                            src={
                              course.thumbnail
                                ? `${API}${course.thumbnail}`
                                : "/assets/img/default-course.jpg"
                            }
                            className="card-img-top"
                            alt={course.title}
                          /> </Link> 
                        </div>
                        <div className="card-body">
                          <h6 className="fw-bold mb-1"><Link href={`/courses/${course.slug || course.id}`}>{course.title}</Link></h6>
                          <p className="text-muted small mb-2">
                            {course.short_description}
                          </p>
                         
                          <div class="courses__item-bottom"><div class="author"><h5 class="price">₹{course.price}</h5></div><h5 class="price"><p class="m-0"><strong>Launch fee:</strong> ₹{course.launch_fee}</p></h5></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted">No courses found.</p>
              )}
            </div>
          </Layout>

          <footer className="bg-light text-center py-3">
            <p>&copy; 2025 Shooliniskill.com. All rights reserved.</p>
          </footer>
        </Styles>
      </Fragment>
    </RequireAuthClient>
  );
};

export default StudentProfile;
