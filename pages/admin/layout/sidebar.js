import React, { useState } from "react";
import Link from "next/link"; 

const Sidebar = () => {

      const [collapsed, setCollapsed] = useState(false);

  return (
    <>
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <span className="logo">Logo</span>
          
          {!collapsed && <div class="flex flex-col gap-0.5 leading-none"><span class="font-semibold">Next Starter</span><span class="">Acme Inc</span></div>}
        </div>

        <nav className="nav-links">
          <Link href="/admin/dashboard">
            Dashboard
          </Link>
          <Link href="/admin/dashboard/products">
            Products
          </Link>
        </nav>

        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "»" : "«"}
        </button>
      </aside>
    
    </>
  )
}

export default Sidebar