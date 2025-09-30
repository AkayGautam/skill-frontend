// pages/student/dashboardLayout.js
import React, { useState, useEffect } from 'react';
import Link from "next/link";
import LogoutButton from '@/components/ui/logout'; 

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const DashboardLayout = ({ children, breadcrumbs = [], title }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isAppsMenuOpen, setIsAppsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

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

  useEffect(() => {
    // load current user for displaying name/avatar in header
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API}/api/auth/me`, { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.authenticated) {
          setUser(data.user);
        }
      } catch (err) {
        // ignore - user will be treated as guest
        console.warn('DashboardLayout: auth/me failed', err);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  // derive avatar (fallback to placeholder)
  const avatarSrc = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `${API}${user.avatar}`)
    : "https://placehold.co/40x40/ddd/555?text=JD";

  return ( 
    <div className={`dashboard-container ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {/* <img src="" alt="Logo" className="logo-img" /> */}
          <h5 className="logo-text">Shoolini Skill</h5>
        </div>

        <nav className="nav-links">
          <div className="menu-label">MENU</div>
          <Link href="/student/profile" className="nav-item active">
            <i className="fas fa-home"></i> <span>Profile</span>
          </Link> 
          <Link href="/student/profile" className="nav-item">
            <i className="fas fa-rss-square"></i> <span>All Courses</span>
          </Link>
          
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Navbar */}
        <nav className="navbar">
          <div className="navbar-left">
            <i className={`${isCollapsed ? 'fas fa-bars' : 'fas fa-times'} burger-icon`} onClick={toggleSidebar}></i>
            <div className="search-box">
              <input type="text" placeholder="Search..." />
              <button type="button" className="search-button">
                <i className="fas fa-search"></i>
              </button>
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
              <div className="profile-info" onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <img src={avatarSrc} alt="Profile" style={{ width: 40, height: 40, borderRadius: '50%' }} />
                <span>{user?.name || 'Guest'}</span>
              </div>
              {isProfileDropdownOpen && (
                <div className="dropdown-menu show">
                  <Link href="/student/profile"><i className="fas fa-user"></i> Profile</Link>
                  <Link href="/student/settings"><i className="fas fa-cog"></i> Settings</Link>
                  <hr className="my-2 border-gray-200" />
                  <div className="d-block">
                    <LogoutButton />
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <h3 className="mb-0"> {title}</h3>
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

        {/* Dashboard Cards */}
        <div className="card-container">
          {children}
        </div>
      </main>

    </div> 
  );
};

export default DashboardLayout;
