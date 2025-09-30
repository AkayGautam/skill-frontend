import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/layout/Layout";
import VideoPopup from "@/components/elements/VidepPopup";
import Link from "next/link";
import Head from "next/head";
import ProtectedVideo from "@/components/ui/ProtectedVideo";


const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

const CourseSingle = () => {
  const router = useRouter();
  const { slug } = router.query;

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeTab, setActiveTab] = useState("info");
  const [sections, setSections] = useState([]);
  const [sectionsLoading, setSectionsLoading] = useState(false);

  const [lessons, setLessons] = useState([]);
  const [videosMap, setVideosMap] = useState({});
  const [lessonsLoading, setLessonsLoading] = useState(false);

  const [openSectionId, setOpenSectionId] = useState(null);
  const [openLessonId, setOpenLessonId] = useState(null);

  useEffect(() => {
    if (!slug) return;

    fetch(`${API}/api/public/courses/${slug}`)
      .then((res) => {
        if (res.status === 404) {
          setNotFound(true);
          setLoading(false);
          return null;
        }
        if (!res.ok) throw new Error("Failed to fetch course");
        return res.json();
      })
      .then((data) => {
        if (data) setCourse(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Course fetch error:", err);
        setNotFound(true);
        setLoading(false);
      });
  }, [slug]);

  // fetch curriculum sections
  useEffect(() => {
    if (!course?.slug && !course?.id) return;

    setSectionsLoading(true);
    fetch(`${API}/api/courses/${course.slug || course.id}/sections`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) setSections(data.sections || []);
      })
      .catch((err) => console.error("Sections fetch error:", err))
      .finally(() => setSectionsLoading(false));
  }, [course]);


  const [currentUser, setCurrentUser] = useState(null);

useEffect(() => {
  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  fetch(`${API}/api/auth/me`, { credentials: "include" })
    .then((res) => res.ok ? res.json() : null)
    .then((data) => {
      if (data?.authenticated) setCurrentUser(data.user);
    })
    .catch((err) => console.warn("auth/me failed", err));
}, []);


  // fetch lessons + videos
  useEffect(() => {
    if (!course?.id) return;

    setLessonsLoading(true);
    fetch(`${API}/api/lessons?course_id=${course.id}`)
      .then((res) => res.json())
      .then(async (data) => {
        const ls = data.lessons || [];
        setLessons(ls);

        const videoMap = {};
        for (const l of ls) {
          try {
            const vRes = await fetch(`${API}/api/lessons/${l.id}/videos`);
            const vData = await vRes.json();
            videoMap[l.id] = vData.videos || [];
          } catch (err) {
            console.error("fetchVideos", err);
            videoMap[l.id] = [];
          }
        }
        setVideosMap(videoMap);
      })
      .catch((err) => console.error("Lessons fetch error:", err))
      .finally(() => setLessonsLoading(false));
  }, [course]);

  if (loading) return <Layout><div style={{ padding: 20 }}>Loading…</div></Layout>;
  if (notFound || !course) return <Layout><div style={{ padding: 20 }}>❌ Course not found</div></Layout>;

  const canonicalPath = `/courses/${course.slug || course.id}`;
  const canonicalUrl = `${API}${canonicalPath}`;

  // Ensure thumbnail URL is absolute
  const thumbnailUrl = course.thumbnail
    ? course.thumbnail.startsWith("http")
      ? course.thumbnail
      : `${API}${course.thumbnail}`
    : "/assets/img/courses/course_thumb02.jpg";

  return (
    <>
      <Head>
        <title>{course.meta_title}</title>
        <meta name="description" content={course.meta_title} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={course.meta_title} />
        <meta property="og:description" content={course.meta_description} />
      </Head>

      <Layout headerStyle={3} footerStyle={1}>
        <section className="courses__breadcrumb-area">
          <div className="container">
            <div className="row">
              <div className="col-lg-8">
                <div className="courses__breadcrumb-content">
                  <Link href="#" className="category">{course.category || "General"}</Link>
                  <h3 className="title">{course.title}</h3>
                  <p>{course.short_description}</p>
                  <ul className="courses__item-meta list-wrap">
                    <li>
                      <div className="author">
                        <Link href="#"><img src="/assets/img/courses/course_author02.png" alt="img" /></Link>
                        <Link href="#">{course.author || "Admin"}</Link>
                      </div>
                    </li>
                    <li><i className="flaticon-timer" /> Duration: {course.duration || "—"}</li>
                    <li>
                      <div className="rating">
                        ⭐ {course.average_rating || "0.0"} ({course.rating_count || 0})
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="courses-details-area section-pb-120">
          <div className="container">
            <div className="row">
              <div className="col-xl-8 col-lg-8">
                <div className="courses__details-wrapper">
                  <ul className="nav nav-tabs" role="tablist">
                    <li className="nav-item">
                      <button
                        className={`nav-link ${activeTab === "info" ? "active" : ""}`}
                        onClick={() => setActiveTab("info")}
                      >
                        Course Information
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        className={`nav-link ${activeTab === "reviews" ? "active" : ""}`}
                        onClick={() => setActiveTab("reviews")}
                      >
                        Reviews
                      </button>
                    </li>
                  </ul>

                  <div className="tab-content">
                    {activeTab === "info" && (
                      <div className="tab-pane active">
                        <div
                          dangerouslySetInnerHTML={{
                            __html: course.description || "<p>No description</p>",
                          }}
                        />

                        {/* Curriculum */}
                        <div className="courses__details-curriculum mt-4">
                          <h4 className="title">Curriculum</h4>
                          {sectionsLoading ? (
                            <p>Loading curriculum…</p>
                          ) : sections.length === 0 ? (
                            <p>No sections available for this course yet.</p>
                          ) : (
                            <div>
                              {sections.map((sec) => {
                                const isOpen = openSectionId === sec.id;
                                return (
                                  <div key={sec.id} className="border mb-2 rounded">
                                    <div
                                      className="p-3 bg-light cursor-pointer d-flex justify-content-between"
                                      onClick={() =>
                                        setOpenSectionId(isOpen ? null : sec.id)
                                      }
                                    >
                                      <strong>{sec.title}</strong>
                                      <span>{isOpen ? "−" : "+"}</span>
                                    </div>
                                    {isOpen && (
                                      <div className="p-3">
                                        <div dangerouslySetInnerHTML={{ __html: sec.description }} />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Lessons + Videos */}
                        <div className="lessons mt-4">
                          <h4 className="title">Lessons</h4>
                          {lessonsLoading ? (
                            <p>Loading lessons…</p>
                          ) : lessons.length === 0 ? (
                            <p>No lessons found for this course.</p>
                          ) : (
                            <div>
                              {lessons.map((ls) => {
                                const vids = videosMap[ls.id] || [];
                                const isOpen = openLessonId === ls.id;
                                return (
                                  <div key={ls.id} className="border mb-2 rounded">
                                    <div
                                      className="p-3 bg-light cursor-pointer d-flex justify-content-between"
                                      onClick={() =>
                                        setOpenLessonId(isOpen ? null : ls.id)
                                      }
                                    >
                                      <strong>{ls.title}</strong>
                                      <span>{isOpen ? "−" : "+"}</span>
                                    </div>
                                    {isOpen && (
                                      <div className="p-3">
                                        {ls.description && (
                                          <div
                                            className="mb-3 text-muted"
                                            dangerouslySetInnerHTML={{ __html: ls.description }}
                                          />
                                        )}
                                        <p><b>Position:</b> {ls.position}</p>
                                        <p><b>Status:</b> {ls.is_free ? "Free" : "Paid"}</p>
                                        <h6>Videos</h6>
                                        {vids.length === 0 ? (
                                          <p>No videos in this lesson.</p>
                                        ) : (
                                         vids.map((v) => (
  <div key={v.id} className="mb-3">
    <div><b>{v.title}</b> {v.is_preview ? "(Preview)" : ""}</div>
    <ProtectedVideo video={v} user={currentUser} />
    {v.video_price > 0 && <p className="text-sm">Price: ₹{v.video_price}</p>}
  </div>
))
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === "reviews" && (
                      <div className="tab-pane active">
                        <h4 className="title">Student Ratings & Reviews</h4>
                        <p>⭐ {course.average_rating || "0.0"} ({course.rating_count || 0})</p>
                        <p>(TODO: Hook into reviews API)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT SIDEBAR */}
              <div className="col-xl-4 col-lg-4">
                <aside className="courses__details-sidebar">
                  <div className="sidebar">
                    <div className="event-widget">
                      <div className="thumb">
                        <img src={thumbnailUrl} alt="Course thumbnail" />
                        <VideoPopup />
                      </div>
                      <div className="event-cost-wrap">
                        <h4 className="price">
                          <strong>Costs:</strong> ₹{course.price || "0.00"}
                        </h4>
                        <Link
                          className="btn"
                          href={{
                            pathname: "/enroll",
                            query: { title: course?.slug || "" },
                          }}
                        >
                          Express Early Interest
                        </Link>
                        <div className="event-information-wrap">
                          <h6 className="title">Course Details</h6>
                          <ul className="list-wrap">
                            <li><i className="flaticon-timer" />Duration <span>{course.duration}</span></li>
                            <li><i className="flaticon-user-1" />Joined <span>{course.enrolled || 0}</span></li>
                            <li><i className="flaticon-bars" />Language <span>{course.language || "EN"}</span></li>
                            <li><i className="flaticon-flash" />Category <span>{course.category}</span></li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
};

export default CourseSingle;
