import { useEffect, useState } from "react";

import DashboardLayout from "./DashboardLayout"; 
import { requireAuthServerSide } from '../../lib/auth';  
import Link from "next/link"; 
import axios from "axios";

export default function AdminDashboard() {

   const [stats, setStats] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/admin/stats`,
          { withCredentials: true }
        );
        setStats(res.data);
      } catch (err) {
        console.error("Error loading admin stats:", err);
      }
    }
    fetchStats();
  }, []);

  return (  

<>
  <DashboardLayout>

      {!stats ? (
      <p className="text-center text-lg text-gray-500 mt-10">
        Loading dashboard data...
      </p>
    ) :
    (
   <div className="container-fluid">
     
        <div className="row justify-content-center">
            <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dashboard-card">
                    <div className="card-icon sales">
                        <i className="fas fa-chart-line"></i>
                    </div>
                    <div className="card-title">Registered User</div>
                    <div className="card-value">{stats.totalUsers}</div>
                    <div className="card-change positive">
                        <i className="fas fa-arrow-up"></i> +12.5%
                    </div>
                    <div className="progress-bar-custom">
                        <div className="progress-fill sales" > 
                    </div>
                    <div className="card-footer">
                        <i className="fas fa-clock"></i> Updated 2 minutes ago
                    </div>
                    </div>
                </div>
            </div>

            <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dashboard-card">
                    <div className="card-icon users">
                        <i className="fas fa-users"></i>
                    </div>
                    <div className="card-title">Active Users</div>
                    <div className="card-value">{stats.totalBlogs}</div>
                    <div className="card-change positive">
                        <i className="fas fa-arrow-up"></i> +8.2%
                    </div>
                    <div className="progress-bar-custom">
                        <div className="progress-fill users"></div>
                    </div> 
                </div>
            </div>

            <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dashboard-card">
                    <div className="card-icon revenue">
                        <i className="fas fa-dollar-sign"></i>
                    </div>
                    <div className="card-title">Total Courses</div>
                    <div className="card-value">10</div>
                    <div className="card-change negative">
                        <i className="fas fa-arrow-down"></i> -3.1%
                    </div>
                    <div className="progress-bar-custom">
                        <div className="progress-fill revenue"></div>
                    </div> 
                </div>
            </div>

            <div className="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                <div className="dashboard-card">
                    <div className="card-icon orders">
                        <i className="fas fa-shopping-cart"></i>
                    </div>
                    <div className="card-title">New Orders</div>
                    <div className="card-value">342</div>
                    <div className="card-change positive">
                        <i className="fas fa-arrow-up"></i> +15.7%
                    </div>
                    <div className="progress-bar-custom">
                        <div className="progress-fill orders"></div>
                    </div> 
                </div>
            </div>
        </div>
    </div>
    )}
</DashboardLayout>

    </>
  );
}
 

export const getServerSideProps = requireAuthServerSide(async (ctx) => {
  return {
    props: {
      userId: ctx.req.userId || null,
    },
  };
}, ["admin"]);