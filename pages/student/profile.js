import React, { useEffect, useState, Fragment } from "react";
import Head from "next/head";
import LogoutButton from "@/components/ui/logout";
import RequireAuthClient from '@/components/RequireAuthClient';

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/$/,
  ""
);

const StudentProfile = () => {
  const [loading, setLoading] = useState(true);
  const [purchases, setPurchases] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);
  const [me, setMe] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      try {
        // 1. Get logged-in user
        const meRes = await fetch(`${API}/api/auth/me`, {
          credentials: "include",
        });
        const meData = await meRes.json();
        if (meRes.ok) {
          setMe(meData.user || meData); // adjust shape
        }

        // 2. Get purchases
        const pRes = await fetch(`${API}/api/users/purchases`, {
          credentials: "include",
        });
        const pData = await pRes.json();
        if (pRes.ok) {
          setPurchases(pData.purchases || []);
        }

        // 3. Get all courses
        const cRes = await fetch(`${API}/api/public/courses`);
        const cData = await cRes.json();
        if (cRes.ok) {
          setCourses(Array.isArray(cData) ? cData : cData.courses || []);
        }
      } catch (err) {
        console.error("Profile load error:", err);
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function fullUrl(path) {
    if (!path) return null;
    return path.startsWith("http") ? path : `${API}${path}`;
  }

  // Join purchases to course details
  const purchasedCourses = purchases
    .map((p) => {
      const courseId = p.course_id ?? p.courseId ?? p.course?.id;
      let course = courses.find((c) => String(c.id) === String(courseId));
      if (!course && p.course) course = p.course;
      return course ? { ...course, purchase: p } : null;
    })
    .filter(Boolean);

  return (
    <RequireAuthClient> 
    <Fragment>
      <Head>
        <title>Student Profile</title>
        <style>{`
          .profile-img {
            width: 150px;
            height: 150px;
            object-fit: cover;
            border-radius: 50%;
            border: 4px solid #fff;
            box-shadow: 0 0 10px rgba(0,0,0,0.2);
          }
          .jumbotron {
            background-color: #f8f9fa;
          }
        `}</style>
      </Head>

      {/* Header/Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top">
        <a className="navbar-brand" href="#">
          {/* <img
            src="https://via.placeholder.com/40"
            width="30"
            height="30"
            className="d-inline-block align-top rounded-circle"
            alt="Profile Picture"
          /> */}
          {me?.name || "Student"}
        </a>
        <LogoutButton />
      </nav>

      <div className="container py-4" style={{ marginTop: "60px" }}> 
      

       
          <>
            <div className=" text-center" style={{ marginTop: "56px" }}>
              {/* <img
                src="https://via.placeholder.com/150"
                className="profile-img mb-3"
                alt="Profile Picture"
              /> */}
              <h1 className="display-4">
                Welcome, {me?.name || "Student"}!
              </h1>
              <p className="lead">
                Here you can find all your purchased courses and video content.
                Keep up the great work! ✨
              </p>
            </div>

              {loading && <div>Loading purchases…</div>}
        {error && <div className="text-danger">{error}</div>}

        {!loading && purchases.length === 0 && (
          <div className="text-center py-5">No purchases found. Once you buy a course it will appear here.</div>
        )}
         {!loading && purchasedCourses.length > 0 && (
          <div> 
            {/* Courses Section */}
            <div className="container py-5" id="courses">
              <h2 className="text-center mb-4">My Courses</h2>
              <div className="row">
                {purchasedCourses.map((course) => (
                  <div className="col-md-4 mb-4" key={course.id}>
                    <div className="card h-100">
                      <img
                        src={
                          course.thumbnail
                            ? fullUrl(course.thumbnail)
                            : "https://via.placeholder.com/400x200"
                        }
                        className="card-img-top"
                        alt={course.title}
                      />
                      <div className="card-body">
                        <h5 className="card-title">{course.title}</h5>
                        <p className="card-text">
                          {course.short_description ||
                            "No description available."}
                        </p>
                        <a
                          href={`/course/${course.slug}`}
                          className="btn btn-primary"
                        >
                          Continue Course
                        </a>
                      </div>
                      <div className="card-footer">
                        <small className="text-muted">
                          Duration: {course.duration || "—"} | Price: ₹
                          {course.price || "0.00"}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <hr />

            {/* Videos Section */}
            <div className="container py-5" id="videos">
              <h2 className="text-center mb-4">Purchased Videos</h2>
              <div className="row">
                {purchasedCourses.map((course) =>
                  course.videos && course.videos.length > 0 ? (
                    course.videos.map((video) => (
                      <div className="col-md-4 mb-4" key={video.id}>
                        <div className="card h-100">
                          {/* <img
                            src={
                              video.thumbnail
                                ? fullUrl(video.thumbnail)
                                : "https://via.placeholder.com/400x200"
                            }
                            className="card-img-top"
                            alt={video.title}
                          /> */}
                          <div className="card-body">
                            <h5 className="card-title">{video.title}</h5>
                            <p className="card-text">
                              {video.description || ""}
                            </p>
                            <a
                              href={fullUrl(video.url)}
                              className="btn btn-info"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Watch Video
                            </a>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : null
                )}
              </div>
            </div>
            </div>
              )}
          </>
      
      </div>

      <footer className="bg-light text-center py-3">
        <p>&copy; 2025 Shooliniskill.com. All rights reserved.</p>
      </footer>
    </Fragment>
    </RequireAuthClient>
  );
};

export default StudentProfile;
