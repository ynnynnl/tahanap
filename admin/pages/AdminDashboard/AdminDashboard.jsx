import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import DashboardCard from "../../components/DashboardCard/DashboardCard";
import { FaUsers, FaBuilding, FaEnvelope } from "react-icons/fa";
import "./AdminDashboard.css";
import axios from "axios"; // Import axios for fetching data
import { buildApi } from "../../services/apiConfig.js";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [totalUsers, setTotalUsers] = useState(0);
  const [totalProperties, setTotalProperties] = useState(0);

  // Fetch data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
  const usersRes = await axios.get(buildApi('/admin/total-users'));
  const propertiesRes = await axios.get(buildApi('/admin/total-properties'));

        setTotalUsers(usersRes.data.totalUsers);
        setTotalProperties(propertiesRes.data.totalProperties);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin");
  };

  return (
    <div className="admin-dashboard">
      <div className="dashboard-body">
        <Sidebar onLogout={handleLogout} />
        <main className="dashboard-content">
          <h1>Admin Dashboard</h1>
          <p>Manage users and properties efficiently.</p>

          <div className="dashboard-cards">
            <DashboardCard title="Total Users" value={totalUsers} icon={<FaUsers />} />
            <DashboardCard title="Properties Listed" value={totalProperties} icon={<FaBuilding />} />
            <DashboardCard title="Messages Received" value="0" icon={<FaEnvelope />} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
