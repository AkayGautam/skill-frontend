// components/VideoList.jsx
import React from "react";

const API_URL =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function VideoList({ videos = [], onEdit, onDelete }) {
  if (!videos?.length)
    return <div className="text-muted p-3">No videos yet for this lesson.</div>;

  return (
    <div className="table-responsive">
      <table className="table table-hover table-striped">
        <thead className="table-dark">
          <tr>
            <th scope="col">#</th>
            <th scope="col">Title</th>
            <th scope="col">Preview</th>
            <th scope="col">Price</th>
            <th scope="col">Video</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {videos.map((v, i) => {
            const url = v.video_url || v.url || v.path || "";
            const absoluteUrl = url
              ? url.startsWith("http")
                ? url
                : `${API_URL}${url.startsWith("/") ? "" : "/"}${url}`
              : null;

            return (
              <tr key={v.id}>
                <th scope="row" className="align-middle">
                  {i + 1}
                </th>

                <td className="align-middle">
                  <div className="fw-bold">{v.title || v.filename || "Untitled"}</div>
                  {v.description && (
                    <div className="text-muted small">{v.description}</div>
                  )}
                </td>

                <td className="align-middle">{v.is_preview ? "Yes" : "No"}</td>

                <td className="align-middle">
                  {v.video_price ? `$${v.video_price}` : "-"}
                </td>

                <td className="align-middle">
                  {absoluteUrl ? (
                    <>
                      <a
                        href={absoluteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="link-primary text-decoration-underline d-block mb-2"
                      >
                        Open video
                      </a>
                      <video
                        controls
                        style={{
                          width: "100%",
                          maxWidth: "320px",
                          borderRadius: "6px",
                        }}
                        src={absoluteUrl}
                      />
                    </>
                  ) : (
                    <div className="text-muted small">No video URL</div>
                  )}
                </td>

                <td className="align-middle">
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => onEdit && onEdit(v)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete && onDelete(v.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
