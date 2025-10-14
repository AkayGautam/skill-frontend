"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import LogoutButton from "@/components/ui/logout";
import ProfileBox from "./component/ProfileBox";
import RequireAuthClient from "@/components/RequireAuthClient";

const DashboardLayout = ({ children, breadcrumbs = [], title }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);

  const pathname = usePathname() || "";
  const router = useRouter();
  const mountedRef = useRef(false);

  const appsSubmenuPrefixes = [
    "/admin/courses",
    "/admin/categories",
    "/admin/videos",
    "/admin/lessons",
  ];

  const isPathInAppsSubmenu = useCallback(
    (path) => appsSubmenuPrefixes.some((p) => path.startsWith(p)),
    [appsSubmenuPrefixes]
  );

  useEffect(() => {
    if (isPathInAppsSubmenu(pathname)) {
      setIsAppsMenuOpen(true);
    }
    setIsProfileDropdownOpen(false);
    setIsNotificationDropdownOpen(false);
    mountedRef.current = true;
  }, [pathname, isPathInAppsSubmenu]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".profile-dropdown")) {
        setIsProfileDropdownOpen(false);
      }
      if (!e.target.closest(".notification-dropdown")) {
        setIsNotificationDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const toggleSidebar = () => setIsCollapsed((s) => !s);

  const toggleAppsMenu = (e) => {
    e && e.stopPropagation();
    setIsAppsMenuOpen((v) => !v);
  };

  const handleOverlayClick = () => setIsAppsMenuOpen(false);

  const onTopNavClick = (href) => {
    if (!href || !isPathInAppsSubmenu(href)) {
      setIsAppsMenuOpen(false);
    }
  };

  const handleSubmenuNav = (e, href) => {
    e && e.preventDefault();
    setIsAppsMenuOpen(true);
    router.push(href);
  };

  const topLinkActive = (href) => (pathname === href ? "active" : "");
  const submenuActive = (prefix) => (pathname.startsWith(prefix) ? "active" : "");

  return (
    <RequireAuthClient>
      <div className={`dashboard-container ${isCollapsed ? "collapsed" : ""}`}>
        {isAppsMenuOpen && <div className="sidebar-overlay" onClick={handleOverlayClick} />}

        <aside className={`sidebar ${isCollapsed ? "collapsed" : ""}`}>
          <div className="sidebar-header">
            <h5 className="logo-text">Shoolini Skill</h5>
          </div>

          <nav className="nav-links">
            <div className="menu-label">MENU</div>

            <Link href="/admin/dashboard" className={`nav-item ${topLinkActive("/admin/dashboard")}`} onClick={() => onTopNavClick("/admin/dashboard")}>
              <i className="fas fa-home"></i> <span>Dashboards</span>
            </Link>

            <Link href="/admin/users/userlist" className={`nav-item ${topLinkActive("/admin/users/userlist")}`} onClick={() => onTopNavClick("/admin/users/userlist")}>
              <i className="fas fa-users"></i> <span>Users</span>
            </Link>

            <Link href="/admin/blogs" className={`nav-item ${topLinkActive("/admin/blogs")}`} onClick={() => onTopNavClick("/admin/blogs")}>
              <i className="fas fa-rss-square"></i> <span>Blogs</span>
            </Link>

            <div className={`nav-item has-dropdown ${isAppsMenuOpen ? "open" : ""} ${isPathInAppsSubmenu(pathname) ? "active" : ""}`}>
              <button
                type="button"
                className="courses-toggle"
                aria-expanded={isAppsMenuOpen}
                aria-controls="courses-submenu"
                onClick={toggleAppsMenu}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsAppsMenuOpen((v) => !v);
                  }
                }}
                style={{ background: "transparent", border: "none", width: "100%", textAlign: "left", padding: 0, cursor: "pointer" }}
              >
                <i className="fas fa-th-large"></i> Courses
                <i className={`fas fa-chevron-down ml-auto transition-transform duration-300 ${isAppsMenuOpen ? "rotate-180" : ""}`}></i>
              </button>
            </div>

            {isAppsMenuOpen && (
              <div className="dropdown-menu-sidebar" id="courses-submenu" role="menu" onClick={(e) => e.stopPropagation()}>
                <a href="/admin/courses" className={`nav-item submenu-item ${submenuActive("/admin/courses")}`} onClick={(e) => handleSubmenuNav(e, "/admin/courses")}>
                  <i className="fas fa-calendar-alt"></i> <span>All Courses</span>
                </a>
                <a href="/admin/categories" className={`nav-item submenu-item ${submenuActive("/admin/categories")}`} onClick={(e) => handleSubmenuNav(e, "/admin/categories")}>
                  <i className="fas fa-comments"></i> <span>Category</span>
                </a>
                <a href="/admin/videos" className={`nav-item submenu-item ${submenuActive("/admin/videos")}`} onClick={(e) => handleSubmenuNav(e, "/admin/videos")}>
                  <i className="fas fa-folder"></i> <span>Course Videos</span>
                </a>
                <a href="/admin/lessons" className={`nav-item submenu-item ${submenuActive("/admin/lessons")}`} onClick={(e) => handleSubmenuNav(e, "/admin/lessons")}>
                  <i className="fas fa-folder"></i> <span>Lessons</span>
                </a>
              </div>
            )}
          </nav>
        </aside>

        <main className="main-content dashboard-container">
          <nav className="navbar">
            <div className="navbar-left">
              <i className={`${isCollapsed ? "fas fa-times " : "fas fa-bars"} burger-icon`} onClick={toggleSidebar}></i>

              <div className="breadcrumb p-0">
                <ol className="d-flex mb-0 align-items-center brdc flex-items-center gap-2">
                  <li>
                    <Link href="/">Dashboard</Link>
                  </li>
                  {breadcrumbs.map((b, i) => (
                    <li key={i} className="d-flex flex-items-center gap-2">
                      <span>/</span>
                      {b.href ? <Link href={b.href}>{b.label}</Link> : <span className="text-gray-700">{b.label}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="navbar-right">
              <div className="notification-dropdown relative">
                <i className="fas fa-bell nav-icon notification-icon" onClick={(e) => { e.stopPropagation(); setIsNotificationDropdownOpen(!isNotificationDropdownOpen); }}></i>
                {isNotificationDropdownOpen && (
                  <div className="dropdown-menu show">
                    <a href="#">Notification 1</a>
                    <a href="#">Notification 2</a>
                    <a href="#">Notification 3</a>
                  </div>
                )}
              </div>

              <div className="profile-dropdown relative">
                <div className="profile-info" onClick={(e) => { e.stopPropagation(); setIsProfileDropdownOpen(!isProfileDropdownOpen); }}>
                  <img src="https://placehold.co/40x40/ddd/555?text=JD" alt="Profile" />
                  <span><ProfileBox /> </span>
                </div>
                {isProfileDropdownOpen && (
                  <div className="dropdown-menu show">
                    <a href="#"><i className="fas fa-user"></i> Profile</a>
                    <a href="#"><i className="fas fa-cog"></i> Settings</a>
                    <hr className="my-2 border-gray-200" />
                    <a href="#"><i className="fas fa-sign-out-alt"></i> <LogoutButton /></a>
                  </div>
                )}
              </div>
            </div>
          </nav>

          <div className="card-container">{children}</div>
        </main>

        <style jsx>{`
 
          .courses-toggle:focus {
            outline: none;
          }
          .dropdown-menu-sidebar {
            z-index: 30;
          }
        `}</style>
      </div>
    </RequireAuthClient>
  );
};

export default DashboardLayout;
