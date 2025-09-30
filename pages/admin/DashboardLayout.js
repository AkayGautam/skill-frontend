

import React, { useState, useEffect } from 'react';
import Link from "next/link";
import LogoutButton from '@/components/ui/logout';
import ProfileBox from './component/ProfileBox';
import RequireAuthClient from '@/components/RequireAuthClient';
 
const DashboardLayout = ({ children, breadcrumbs = [], title }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
 
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.profile-dropdown')) {
        setIsProfileDropdownOpen(false);
      }
      if (!e.target.closest('.notification-dropdown')) {
        setIsNotificationDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleAppsMenu = (e) => {
    e.preventDefault();
    setIsAppsMenuOpen(!isAppsMenuOpen);
  };


  return (
    <RequireAuthClient> 
   
    <div className={`dashboard-container ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {/* <img src="" alt="Logo" className="logo-img" /> */}
          <h5 className="logo-text">Shoolini Skill</h5>
        </div>

        <nav className="nav-links">
          <div className="menu-label">MENU</div>
          <Link href="/admin/dashboard" className="nav-item active">
            <i className="fas fa-home"></i> <span>Dashboards</span>
          </Link>
          <Link href="/admin/users/userlist" className="nav-item">
            <i className="fas fa-users"></i> <span>Users</span>
          </Link>
          <Link href="/admin/blogs" className="nav-item">
            <i className="fas fa-rss-square"></i> <span>Blogs</span>
          </Link>
          <Link href="#" className="nav-item has-dropdown" onClick={toggleAppsMenu}>
            <i className="fas fa-th-large"></i> <span>Courses</span>
            <i className={`fas fa-chevron-down ml-auto transition-transform duration-300 ${isAppsMenuOpen ? 'rotate-180' : ''}`}></i>
          </Link>
          {isAppsMenuOpen && (
            <div className="dropdown-menu-sidebar">
              <Link href="/admin/courses" className="nav-item submenu-item">
                <i className="fas fa-calendar-alt"></i> <span>All Courses</span>
              </Link>
              <Link href="/admin/categories" className="nav-item submenu-item">
                <i className="fas fa-comments"></i> <span>Category</span>
              </Link>
               <Link href="/admin/videos" className="nav-item submenu-item">
                <i className="fas fa-folder"></i> <span>Course Videos</span>
              </Link>
              <Link href="/admin/lessons" className="nav-item submenu-item">
                <i className="fas fa-folder"></i> <span>Lesseons</span>
              </Link>
            </div>
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content dashboard-container">
        {/* Navbar */}
        <nav className="navbar">
          <div className="navbar-left">
            <i className={`${isCollapsed ? 'fas fa-times ' : 'fas fa-bars'} burger-icon`} onClick={toggleSidebar}></i>

             {/* Breadcrumb */}
        <div className="breadcrumb p-0"> 
          <ol className="d-flex mb-0 align-items-center brdc flex-items-center gap-2">
            <li><Link href="/">Dashboard</Link></li>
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
              <i className="fas fa-bell nav-icon notification-icon" onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}></i>
              {isNotificationDropdownOpen && (
                <div className="dropdown-menu show">
                  <a href="#">Notification 1</a>
                  <a href="#">Notification 2</a>
                  <a href="#">Notification 3</a>
                </div>
              )}
            </div>
            <div className="profile-dropdown relative">
              <div className="profile-info" onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}>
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
       

        {/* Dashboard Cards */}
        <div className="card-container">

          {children}


        </div>
      </main>

    </div>
    </RequireAuthClient>
      );
};

export default DashboardLayout;
