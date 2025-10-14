"use client";

import React, { useEffect, useState, Fragment, useRef, useMemo } from "react";
import Head from "next/head";
import RequireAuthClient from "@/components/RequireAuthClient";
import Styles from "./studentStyle";
import Link from "next/link";
import Player from "./component/Player";
import LectureTabs from "./component/LectureTabs";
import Curriculum from "./component/Curriculum";
import { formatTime, parseDurationString } from "./component/helpers";
import { loadWatchedFromStorage } from "./component/persistence";
import { apiGet } from "./component/apiClient";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const WATCHED_THRESHOLD = 0.9;

function normalizeVideoUrl(API, maybeUrl) {
  if (!maybeUrl) return null;
  let s = String(maybeUrl).trim();
  if (/^https?:\/\//i.test(s)) return s;
  s = s.replace(/^\/+/, "");
  s = s.replace(/^uploads\/uploads\//, "uploads/");
  s = s.replace(/^public\/upload\//, "uploads/");
  s = s.replace(/^upload\//, "uploads/");
  if (!s.startsWith("uploads/")) s = "uploads/" + s.replace(/^\/+/, "");
  return `${API}/${s}`;
}

async function fetchCourseSectionsFromAPI(courseId, API_BASE) {
  try {
    const lessonsRes = await fetch(`${API_BASE}/api/lessons`, { credentials: "include" });
    const lessonsJson = await lessonsRes.json();
    const lessons = (lessonsJson.lessons || []).filter((l) => Number(l.course_id) === Number(courseId));
    const sections = [];
    for (const lesson of lessons) {
      const videosRes = await fetch(`${API_BASE}/api/lessons/${lesson.id}/videos`, { credentials: "include" });
      const videosJson = await videosRes.json();
      const videos = videosJson.videos || [];
      const processedVideos = videos.map((v, i) => ({
        id: v.id,
        video_id: v.id,
        title: v.title || `Video ${i + 1}`,
        duration: v.duration_seconds ? `${Math.floor(v.duration_seconds / 60)}:${String(v.duration_seconds % 60).padStart(2, "0")}` : null,
        durationSeconds: v.duration_seconds || 0,
        video_url: normalizeVideoUrl(API_BASE, v.video_url),
        is_preview: Number(v.is_preview || 0),
        video_price: v.video_price || 0,
        lesson_id: lesson.id,
      }));
      sections.push({ id: lesson.id, title: lesson.title || `Lesson ${lesson.id}`, lectures: processedVideos });
    }
    return sections;
  } catch (e) {
    console.error("fetchCourseSectionsFromAPI error", e);
    return [];
  }
}

const StudentCourses = () => {
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [courses, setCourses] = useState([]);
  const [me, setMe] = useState(null);
  const [sections, setSections] = useState([]);
  const [openSectionId, setOpenSectionId] = useState(null);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [courseSlug, setCourseSlug] = useState(null);
  const [hasCourseAccess, setHasCourseAccess] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  // NEW: store raw lessons from API so LectureTabs can render descriptions
  const [lessons, setLessons] = useState([]);

  const html5Ref = useRef(null);
  const [watchedMap, setWatchedMap] = useState({});
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [allWatched, setAllWatched] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { ok: meOk, json: meJson } = await apiGet("/api/auth/me");
        if (meOk) setMe(meJson.user || meJson);

        const { ok: pOk, json: pJson } = await apiGet("/api/users/purchases");
        const pList = pOk ? (pJson.purchases || pJson || []) : [];
        setPurchases(Array.isArray(pList) ? pList : []);

        const { ok: cOk, json: cJson } = await apiGet("/api/public/courses");
        const courseList = cOk ? (Array.isArray(cJson) ? cJson : cJson.courses || []) : [];
        setCourses(courseList);

        let candidateCourse = null;
        if (pList.length) {
          const firstPurchase = pList[0];
          const courseIdFromPurchase = firstPurchase.course_id ?? firstPurchase.course?.id ?? null;
          candidateCourse = courseList.find((c) => String(c.id) === String(courseIdFromPurchase)) || firstPurchase.course || null;
        }
        if (!candidateCourse && courseList.length) candidateCourse = courseList[0];

        const API_BASE = API;
        const courseSlugVal = candidateCourse ? (candidateCourse.slug || candidateCourse.id) : null;
        setCourseSlug(courseSlugVal);

        const access = pList.some((p) => {
          const status = String(p.status || p.purchase_status || p.state || "").toLowerCase();
          const cid = p.course_id ?? p.course?.id ?? null;
          return (status === "completed" || status === "done") && cid && candidateCourse && String(cid) === String(candidateCourse.id);
        });
        setHasCourseAccess(Boolean(access));

        // fetch sections (videos grouped by lesson)
        const extractedSections = candidateCourse ? await fetchCourseSectionsFromAPI(candidateCourse.id, API_BASE) : [];
        setSections(extractedSections);
        const firstSection = extractedSections[0];
        if (firstSection) {
          setOpenSectionId(firstSection.id);
          setSelectedLecture(firstSection.lectures[0] || null);
        }

        // NEW: fetch raw lessons (with description) and filter for candidateCourse
        try {
          const { ok: lessonsOk, json: lessonsJson } = await apiGet("/api/lessons");
          const allLessons = lessonsOk ? (lessonsJson.lessons || lessonsJson || []) : [];
          const filtered = allLessons.filter((l) => candidateCourse && String(l.course_id) === String(candidateCourse.id));
          setLessons(filtered);
        } catch (err) {
          console.warn("Could not load lessons for descriptions", err);
          setLessons([]);
        }

        // load watched map (your helper)
        const persisted = loadWatchedFromStorage();
        // ensure object
        setWatchedMap(persisted && typeof persisted === "object" ? persisted : {});

      } catch (err) {
        console.error("Profile load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const refreshPurchases = async () => {
    try {
      const { ok: pOk, json: pJson } = await apiGet("/api/users/purchases");
      const pList = pOk ? (pJson.purchases || pJson || []) : [];
      setPurchases(Array.isArray(pList) ? pList : []);
    } catch (e) {
      console.warn("Could not refresh purchases", e);
    }
  };

  const completedCourses = useMemo(() => {
    const out = new Map();
    for (const p of (purchases || [])) {
      const status = String(p.status || p.purchase_status || p.state || "").toLowerCase();
      if (status !== "completed" && status !== "done") continue;
      const cid = p.course_id ?? p.course?.id ?? null;
      if (!cid) continue;
      const key = String(cid);
      if (!out.has(key)) {
        const title = p.course_title || (p.course && p.course.title) || (courses.find(c => String(c.id) === String(cid))?.title) || `Course ${cid}`;
        out.set(key, { course_id: cid, course_title: title, status: "completed" });
      }
    }
    return Array.from(out.values());
  }, [purchases, courses]);

  const pendingPurchases = useMemo(() => {
    const out = new Map();
    for (const p of (purchases || [])) {
      const status = String(p.status || p.purchase_status || p.state || "").toLowerCase();
      if (status === "completed" || status === "done") continue;
      const cid = p.course_id ?? p.course?.id ?? null;
      const key = cid ? String(cid) : (p.purchase_id ? `purchase-${p.purchase_id}` : Math.random().toString(36).slice(2));
      if (!out.has(key)) {
        const title = p.course_title || (p.course && p.course.title) || (cid ? (courses.find(c => String(c.id) === String(cid))?.title) : `Purchase ${p.purchase_id}`) || "Unknown";
        out.set(key, { course_id: cid, course_title: title, status: status || "pending" });
      }
    }
    return Array.from(out.values());
  }, [purchases, courses]);

  const handleCoursePurchase = async () => {
    try {
      setPurchasing(true);
      const base = API;
      let currentCourse = courses[0];
      if (purchases?.length) {
        const p = purchases[0];
        const cid = p.course_id ?? p.course?.id ?? null;
        if (cid) currentCourse = courses.find(c => String(c.id) === String(cid)) || currentCourse;
      }
      if (!currentCourse || !currentCourse.id) {
        alert("No valid course to purchase.");
        return;
      }
      const res = await fetch(`${base}/api/debug/purchases/complete`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id: Number(currentCourse.id), payment_provider: "manual", payment_reference: `manual-course-${Date.now()}` }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        alert("Payment recorded. Refreshing purchases.");
        await refreshPurchases();
        setHasCourseAccess(true);
      } else {
        console.error("Purchase endpoint:", json);
        alert("Purchase failed on server. Check logs.");
      }
    } catch (err) {
      console.error("handleCoursePurchase error", err);
      alert("Purchase failed.");
    } finally {
      setPurchasing(false);
    }
  };

  // ---- WATCHED TRACKING: mark a video as watched locally and persist ----
  const markWatched = (videoId) => {
    if (!videoId) return;
    setWatchedMap((prev) => {
      const key = String(videoId);
      if (prev && prev[key]) return prev; // already marked
      const next = { ...(prev || {}), [key]: true };
      try {
        // persist under same key your load helper likely reads
        localStorage.setItem("watched_map", JSON.stringify(next));
      } catch (e) {
        console.warn("Could not persist watched_map", e);
      }
      return next;
    });
  };
  // ---------------------------------------------------------------------

  useEffect(() => {
    let total = 0;
    let watchedTotal = 0;
    const ids = new Set();
    sections.forEach((s) => (s.lectures || []).forEach((lec) => {
      total += lec.durationSeconds || 0;
      ids.add(String(lec.id));
      if (watchedMap[lec.id] || watchedMap[String(lec.id)]) watchedTotal += lec.durationSeconds || 0;
    }));
    setTotalSeconds(total);
    setWatchedSeconds(watchedTotal);
    setAllWatched(total > 0 && Object.keys(watchedMap).filter((id) => ids.has(String(id))).length === ids.size);
  }, [sections, watchedMap]);

  const toggleSection = (id) => setOpenSectionId((prev) => (prev === id ? null : id));
  const handleSelectLecture = (lec) => { setSelectedLecture(lec); window?.scrollTo?.({ top: 0, behavior: "smooth" }); };
  const onGetCertificate = () => alert("All videos watched — certificate unlocked!");

  const lectureIdsSet = new Set();
  sections.forEach((s) => (s.lectures || []).forEach((l) => lectureIdsSet.add(String(l.id))));
  const watchedLectureCount = Object.keys(watchedMap).filter((id) => lectureIdsSet.has(String(id))).length;
  const totalLectureCount = sections.reduce((acc, s) => acc + (s.lectures?.length || 0), 0);
  const progressPercent = totalSeconds ? Math.round((watchedSeconds / totalSeconds) * 100) : 0;

  return (
    <RequireAuthClient>
      <Fragment>
        <Head><title>Student Lecture View</title></Head>
        <Styles>
          <div className="mdk-header-layout__content page-content">
            <div className="navbar navbar-expand-sm navbar-dark-white bg-gradient-primary p-sm-0 ">
              <div className="container-fluid page__container">
                <div className="collapse navbar-collapse" id="navbar-submenu2">
                  <div className="navbar-collapse__content pb-16pt pb-sm-0">
                    <ul className="nav navbar-nav">
                      <li className="nav-item p-0 active"><Link href="/student/profile" className="nav-link">Back to Home</Link></li>
                      <li className="nav-item p-0 active"><Link href="/student/courses" className="nav-link">
                            {completedCourses.length ? (
                          <ul className="list-group bg-transparent">
                            {completedCourses.map(c => (
                              <li key={c.course_id} className="bg-transparent border-none text-white list-group-item d-flex justify-content-between align-items-center">
                                <span>{c.course_title}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted mb-0">No completed purchases yet.</p>
                        )}
                      </Link></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="pb-4 pt-0 py-md-5 bg-light">
              <div className="container-fluid">
                <div className="row m-0">
                 
                  <div className="col-lg-9 col-md-8">

                    <Player
                      playerType={selectedLecture ? "html5" : null}
                      selectedLecture={selectedLecture}
                      html5Ref={html5Ref}
                      isCoursePaid={hasCourseAccess}
                      // pass threshold and callback
                      previewDurationSeconds={10}
                      watchThreshold={WATCHED_THRESHOLD}
                      onWatched={(videoId) => {
                        // mark immediately in UI + localStorage
                        markWatched(videoId);
                        // optionally you can also request a fresh server update here
                      }}
                    />
                    <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap">
                      <h1 className="h3 fw-bold text-dark m-0 pt-3">{selectedLecture ? selectedLecture.title : "No lecture selected"}</h1>
                      <div className="d-flex align-items-center mt-2 mt-sm-0 flex-shrink-0">
                        <span className="text-muted small me-3 fw-medium">{formatTime(0)}{selectedLecture && selectedLecture.duration ? ` / ${selectedLecture.duration}` : ""}</span>
                      </div>
                    </div>

                    {/* FIXED: pass real lessons state and courseSlug state */}
                    <LectureTabs
                      lessons={lessons}
                      selectedLecture={selectedLecture}
                      onSelectLecture={(lesson) => setSelectedLecture(lesson)}
                      courseSlug={courseSlug}
                      watchedMap={watchedMap} // pass watched info
                    />
                  </div>

                  <div className="col-lg-3 col-md-4">
                      <div className="card mb-3 mt-0">
                      <div className="card-body">
                        <h5 className="fw-bold mb-2">Completed Purchases</h5>
                        {completedCourses.length ? (
                          <ul className="list-group">
                            {completedCourses.map(c => (
                              <li key={c.course_id} className="list-group-item d-flex justify-content-between align-items-center">
                                <span>{c.course_title}</span>
                                <span className="badge bg-success ms-2">{c.status}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-muted mb-0">No completed purchases yet.</p>
                        )}
                      </div>
                    </div>
                    {!hasCourseAccess ? (
                      <div className="card mb-3">
                        <div className="card-body py-16pt text-center">
                          <span className="icon-holder icon-holder--outline-secondary rounded-circle d-inline-flex mb-8pt">
                            <i className="material-icons">timer</i>
                          </span>
                          <h4 className="card-title"><strong>Unlock Lesson</strong></h4>
                          <p className="card-subtitle text-70 mb-24pt">Get access to all videos in the library</p>
                          <button className="btn btn-accent mb-8pt" onClick={handleCoursePurchase} disabled={purchasing}>{purchasing ? "Processing..." : "Let's Start - Only $19.00/mo"}</button>
                          <p className="mb-0 mt-2">Have an account? <a href="/">Login</a></p>
                        </div>
                      </div>
                    ) : (
                      <div className="card course-sidebar-card shadow-lg border-0 rounded-3 sticky-top" style={{ top: '1.5rem' }}>
                        <div className="card-body p-0">
                          <h5 className="fw-bold text-dark mb-3 border-bottom pb-2 mt-3"><i className="bi bi-bar-chart-fill me-2 text-info"></i> Course Progress</h5>
                          <div className="p-3 mb-4 bg-white border border-info rounded">
                            <p className="small text-muted mb-1 fw-medium">Watched: <strong className="text-primary">{watchedLectureCount} / {totalLectureCount} lectures</strong></p>
                            <div className="progress mb-2" style={{ height: '10px' }}>
                              <div className="progress-bar progress-bar-gradient" role="progressbar" style={{ width: `${progressPercent}%` }} aria-valuenow={progressPercent} aria-valuemin="0" aria-valuemax="100"></div>
                            </div>
                            <p className="small text-muted mb-0 fw-medium">Time: <strong className="text-dark">{formatTime(watchedSeconds)} / {formatTime(totalSeconds)}</strong></p>
                          </div>

                          {allWatched && <button onClick={onGetCertificate} className="btn btn-warning w-100 mb-4 fw-bold shadow-sm py-2"><i className="bi bi-patch-check-fill me-2"></i> Get Your Certificate!</button>}

                          <Curriculum sections={sections} selectedLectureId={selectedLecture ? selectedLecture.id : null} onSelect={handleSelectLecture} openSectionId={openSectionId} toggleSection={toggleSection} watchedMap={watchedMap} />
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>

          </div>
        </Styles>
      </Fragment>
    </RequireAuthClient>
  );
};

export default StudentCourses;
