import Isotope from "isotope-layout"; 
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export default function PortfolioFilter1() {
  const isotope = useRef(null);
  const gridRef = useRef(null);
  const [filterKey, setFilterKey] = useState("*");
  const [courses, setCourses] = useState([]);
  const pendingFilterRef = useRef(null);
 
  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(`${API}/api/public/courses`)
      .then((res) => res.json())
      .then((data) => {
        setCourses(data);
      })
      .catch((err) => console.error("Error loading courses:", err));
  }, []);

  useEffect(() => {
  if (courses.length === 0) return;
  if (!gridRef.current) return;

  isotope.current = new Isotope(gridRef.current, {
    itemSelector: ".grid-item",
    percentPosition: true,
    layoutMode: "fitRows",
    masonry: {
      columnWidth: ".grid-item",
    },
    transitionDuration: "0.6s",
  });

  return () => {
    if (isotope.current) {
      isotope.current.destroy();
      isotope.current = null;
    }
  };
}, [courses]);
 
  useEffect(() => {
    const selector = filterKey === "*" ? "*" : `.${filterKey}`;
    if (!isotope.current) {
      pendingFilterRef.current = selector;
      return;
    }
    try {
      isotope.current.arrange({ filter: selector });
    } catch (err) {
      console.warn("[Isotope] arrange failed:", err);
    }
  }, [filterKey]);

  const handleFilterKeyChange = useCallback((key) => () => setFilterKey(key), []);
  const activeBtn = (value) => (value === filterKey ? "active" : "");

  return (
    <>
      <div className="section__title-wrap">
        <div className="row align-items-end">
          <div className="col-lg-6">
            <div className="section__title text-lg-start">
              <span className="sub-title">10,000+ Unique Online Courses</span>
              <h2 className="title tg-svg">
                Our{" "}
                <span className="position-relative">
                  <span
                    className="svg-icon"
                    id="svg-4"
                    data-svg-icon="assets/img/icons/title_shape.svg"
                  />
                  Featured
                </span>{" "}
                Courses
              </h2>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="courses__nav-active">
              <button
                className={activeBtn("*")}
                onClick={handleFilterKeyChange("*")}
              >
                All Courses <span>New</span>
              </button>
              <button
                className={activeBtn("Design")}
                onClick={handleFilterKeyChange("Design")}
              >
                Design
              </button>
              <button
                className={activeBtn("Marketing")}
                onClick={handleFilterKeyChange("Marketing")}
              >
                Marketing
              </button>
              <button
                className={activeBtn("Development")}
                onClick={handleFilterKeyChange("Development")}
              >
                Development
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* COURSES GRID */}
      <div
        ref={gridRef}
        className="row courses-active row-cols-1 row-cols-xl-3 row-cols-lg-2 row-cols-md-2 row-cols-sm-1 courses-grid"
        dir="ltr"
      >
        {courses.map((item) => (
          <div className={`col grid-item ${item.category}`} key={item.id}>
            <div className="courses__item shine__animate-item">
              <div className="courses__item-thumb">
                {item.category && (
                  <Link
                    href="#"
                    className="courses__item-tag"
                    style={{
                      backgroundColor:
                        item.category === "Marketing"
                          ? "#BC18E4"
                          : item.category === "Design"
                          ? "#04BC53"
                          : "#FF109F",
                    }}
                  >
                    {item.category}
                  </Link>
                )}
                <Link href={`/course/${item.slug}`} className="shine__animate-link">
                  <img
                    src={
                      item.thumbnail
                        ? `${process.env.NEXT_PUBLIC_API_URL}${item.thumbnail}`
                        : "/assets/img/courses/course_thumb02.jpg"
                    }
                    alt={item.title}
                  />
                </Link>
              </div>
              <div className="courses__item-content">
                <ul className="courses__item-meta list-wrap w-100">
                  <li>
                    <i className="flaticon-file" /> Start on :{" "}
                    {item.start_on || "TBA"}
                  </li>
                  <li>
                    <i className="flaticon-timer" /> {item.duration || "—"}
                  </li>
                </ul>

                <h5 className="title">
                  <Link href={`/course/${item.slug}`}>{item.title}</Link>
                </h5>

                <p className="item-description">
                  {(item?.short_description ?? "").trim().split(/\s+/).length > 10 ? (
                    <>
                      {item.short_description
                        .trim()
                        .split(/\s+/)
                        .slice(0, 10)
                        .join(" ")}
                      …{" "}
                      <Link
                        href={`/course/${item.slug}`}
                        className="text-blue-600 underline"
                      >
                        Read more
                      </Link>
                    </>
                  ) : (
                    item?.short_description ?? ""
                  )}
                </p>

                <div className="courses__item-rating">
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <span className="rating-count">
                    ({item.rating_count || 0})
                  </span>
                </div>

                <div className="courses__item-bottom">
                  <div className="author">
                    <h5 className="price">₹{item.price || "0.00"}</h5>
                  </div>
                  {item.launch_fee && (
                    <h5 className="price">
                      <p className="m-0">
                        <strong>Launch fee:</strong> ₹{item.launch_fee}
                      </p>
                    </h5>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
