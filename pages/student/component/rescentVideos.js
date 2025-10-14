// /pages/student/component/RescentVideos.jsx
import React from "react";
import Link from "next/link";

export default function RescentVideos({ recentVideos = [] }) {
  if (!recentVideos.length) {
    return <p className="text-muted">No recently watched videos yet.</p>;
  }

  return (
    <div className="row">
      {recentVideos.map((video) => (
        <div className="col-md-4 mb-3" key={video.video_id}>
          <Link
            href={`/student/lessons/${video.lesson_id}?video=${video.video_id}`}
            className="text-decoration-none text-dark"
          >
            <div className="card shadow-sm h-100" style={{ cursor: "pointer" }}>
              <img
                src={video.thumbnail || "/assets/img/default-thumb.jpg"}
                className="card-img-top"
                alt={video.video_title}
                style={{ height: "180px", objectFit: "cover" }}
              />
              <div className="card-body">
                <h6 className="fw-bold mb-1">{video.video_title}</h6>
                <p className="text-muted small mb-0">
                  {video.course_title} • {video.lesson_title}
                </p>
              </div>
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}
