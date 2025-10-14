// /pages/student/component/Curriculum.jsx
import React from "react";
import { formatTime } from "./helpers";

export default function Curriculum({ sections = [], selectedLectureId, onSelect, openSectionId, toggleSection, watchedMap = {} }) {
  return (
    <div className="p-3">
      <h5 className="fw-bold text-dark mb-3 border-bottom pb-2"><i className="bi bi-list-ul me-2 text-info"></i> Curriculum</h5>

      <div className="accordion accordion-flush" id="courseCurriculum">
        {sections.map((section) => (
          <div key={section.id} className="accordion-item border-0 border-bottom">
            <h2 className="accordion-header" id={`heading-${section.id}`}>
              <button
                className={`accordion-button flex-wrap fw-bold p-3 ${openSectionId !== section.id ? 'collapsed' : ''}`}
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={openSectionId === section.id}
                data-bs-toggle="collapse"
                data-bs-target={`#collapse-${section.id}`}
              >
                {section.title}
                <small className="badge text-dark pl-0">Total {section.lectures.length} Lectures</small>
              </button>
            </h2>

            <div id={`collapse-${section.id}`} className={`accordion-collapse collapse ${openSectionId === section.id ? 'show' : ''}`} aria-labelledby={`heading-${section.id}`} data-bs-parent="#courseCurriculum">
              <div className="accordion-body p-0">
                <div className="list-group list-group-flush">
                  {section.lectures.map((lecture) => {
                    const isActive = selectedLectureId && lecture.id === selectedLectureId;
                    const isWatched = !!watchedMap[lecture.id];
                    return (
                      <a key={lecture.id} className={`list-group-item list-group-item-action lecture-item border-start-0 border-end-0 ${isActive ? 'active' : ''}`} onClick={() => onSelect(lecture)}>
                        <div className="d-flex align-items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26" fill="none">
                            <rect x="0.5" y="0.5" width="25" height="25" rx="12.5" fill="white" stroke="#B2BDCD"/>
                            <path d="M17.5 12.134C18.1667 12.5189 18.1667 13.4811 17.5 13.866L11.5 17.3301C10.8333 17.715 10 17.2339 10 16.4641L10 9.5359C10 8.7661 10.8333 8.28497 11.5 8.66987L17.5 12.134Z" fill="#5A7093"/>
                          </svg>
                          <div className="flex-grow-1 pl-2">
                            <p className={`mb-0 text-truncate ${isActive ? 'text-dark' : 'text-body'}`} title={lecture.title}>{lecture.title}</p>
                          </div>
                          <div className="d-flex flex-column align-items-end ms-2">
                            <span className="text-muted small">{lecture.duration || formatTime(lecture.durationSeconds)}</span>
                            {isWatched && <span className="small text-success">Watched</span>}
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
