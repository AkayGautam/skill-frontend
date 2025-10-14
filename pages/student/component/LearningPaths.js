"use client";
import React, { useEffect, useRef, useState } from "react"; 

const samplePaths = [
  { id: 1, title: "Angular", subtitle: "24 courses", progressPct: 80, icon: "A", minutesLeft: 50, lessons: 12, rating: 4 },
  { id: 2, title: "WordPress", subtitle: "24 courses", progressPct: 10, icon: "W", minutesLeft: 120, lessons: 30, rating: 5 },
  { id: 3, title: "React", subtitle: "18 courses", progressPct: 30, icon: "R", minutesLeft: 20, lessons: 8, rating: 4 },
  { id: 4, title: "Vue", subtitle: "12 courses", progressPct: 66, icon: "V", minutesLeft: 10, lessons: 6, rating: 5 },
];

export default function LearningPaths({ paths = samplePaths }) {
  const containerRef = useRef(null);
  const popupRef = useRef(null);
  const itemRefs = useRef({});
  const [openFor, setOpenFor] = useState(null);
  const [popupStyle, setPopupStyle] = useState({});
  const [popupSide, setPopupSide] = useState("right"); // 'right' or 'left'

  useEffect(() => {
    function handleDocClick(e) {
      const clickedInsideItem =
        openFor && itemRefs.current[openFor] && itemRefs.current[openFor].contains(e.target);
      const clickedInsidePopup = popupRef.current && popupRef.current.contains(e.target);

      if (!clickedInsideItem && !clickedInsidePopup) {
        setOpenFor(null);
      }
    }

    function handleKey(e) {
      if (e.key === "Escape") setOpenFor(null);
    }

    document.addEventListener("mousedown", handleDocClick);
    document.addEventListener("touchstart", handleDocClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleDocClick);
      document.removeEventListener("touchstart", handleDocClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [openFor]);

  function openPopupFor(id) {
    const itemEl = itemRefs.current[id];
    const containerEl = containerRef.current;
    if (!itemEl || !containerEl) {
      setOpenFor(id);
      return;
    }

    const itemRect = itemEl.getBoundingClientRect();
    const containerRect = containerEl.getBoundingClientRect();

    const popupWidth = 300; 
    const desiredRight = itemRect.right - containerRect.left + 12; 
    const desiredLeftIfFlipped = itemRect.left - containerRect.left - popupWidth - 12; 

    const availableRight = containerRect.right - itemRect.right;
    const availableLeft = itemRect.left - containerRect.left;

    let side = "right";
    let left = desiredRight;
    if (availableRight < popupWidth + 16 && availableLeft >= popupWidth + 16) {
      side = "left";
      left = desiredLeftIfFlipped;
    } else if (availableRight < popupWidth + 16 && availableLeft < popupWidth + 16) {
      side = "right";
      left = Math.max(8, containerRect.width - popupWidth - 12);
    }

    let top = itemRect.top - containerRect.top + itemRect.height / 2 - 120 / 2; estimate
    const maxTop = containerRect.height - 160;
    if (top < 8) top = 8;
    if (top > maxTop) top = maxTop;

    setPopupStyle({ left: `${left}px`, top: `${top}px` });
    setPopupSide(side);
    setOpenFor(id);
  }

  return (
    <div className="lp-wrapper container" ref={containerRef}>
      <h2 className="lp-title">Learning Paths</h2>

      <div className="lp-list">
        {paths.map((p) => (
          <div
            key={p.id}
            className="lp-item"
            ref={(el) => (itemRefs.current[p.id] = el)}
          >
            <div className="lp-left">
           
              <div className="lp-meta">
                <div className="lp-name">{p.title}</div>
                <div className="lp-sub">{p.subtitle}</div>
              </div>
            </div>

            <div className="lp-actions">
              <button
                className="lp-resume-btn"
                onClick={() =>
                  openFor === p.id ? setOpenFor(null) : openPopupFor(p.id)
                }
                aria-expanded={openFor === p.id}
                aria-controls={`lp-popup-${p.id}`}
              >
                Resume
              </button>
            </div>
          </div>
        ))}
      </div>

      {openFor && (
        <div
          id={`lp-popup-${openFor}`}
          className={`lp-popup ${popupSide === "left" ? "left" : "right"}`}
          style={popupStyle}
          ref={popupRef}
          role="dialog"
          aria-modal="false"
        >
          <div className="lp-popup-inner">
            <div className="lp-popup-header">
              <div className="lp-popup-icon">
                {paths.find((x) => x.id === openFor)?.icon || "A"}
              </div>
              <div>
                <div className="lp-popup-title">
                  {paths.find((x) => x.id === openFor)?.title}
                </div>
                <div className="lp-popup-sub">
                  {paths.find((x) => x.id === openFor)?.subtitle}
                </div>
              </div>
            </div>

            <div className="lp-popup-info">
              <div className="lp-popup-line">
                <span>🕒</span>
                <span>
                  {paths.find((x) => x.id === openFor)?.minutesLeft} minutes left
                </span>
                <span className="dot">•</span>
                <span>
                  {paths.find((x) => x.id === openFor)?.lessons} lessons
                </span>
              </div>
            </div>

            <div className="lp-popup-cta">
              <button className="btn-primary">Resume</button>
              <button className="btn-outline">Start over</button>
            </div>

            <div className="lp-popup-footer">
              Your rating
              <span className="stars">
                {"★".repeat(paths.find((x) => x.id === openFor)?.rating || 4)}
                {"☆".repeat(5 - (paths.find((x) => x.id === openFor)?.rating || 4))}
              </span>
              <span className="rating-num">4/5</span>
            </div>
          </div>
 
          <div className={`lp-popup-arrow ${popupSide === "left" ? "arrow-left" : "arrow-right"}`} />
        </div>
      )}
    </div>
  );
}
