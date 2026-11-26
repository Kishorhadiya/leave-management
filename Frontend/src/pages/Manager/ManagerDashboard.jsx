import { useState, useEffect } from "react";
import { Users, Clock, CheckCircle2, XCircle, UserCheck } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const formatDate = (dateStr) => {
  if (!dateStr) return "-";
  return dateStr.includes("T") ? dateStr.split("T")[0] : dateStr;
};

const StatusBadge = ({ status }) => {
  const s = status ? status.toLowerCase() : "";
  if (s === "approved") return <span className="badge badge-approved">Approved</span>;
  if (s === "rejected") return <span className="badge badge-rejected">Rejected</span>;
  return <span className="badge badge-pending">Pending</span>;
};

const ManagerDashboard = () => {
  const { user, token } = useAuth();

  const [teamLeaves, setTeamLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/teamLeaves`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeamLeaves(res.data.leaves || []);
      } catch (err) {
        console.error("Manager dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const pending = teamLeaves.filter((l) => l.status?.toLowerCase() === "pending").length;
  const approved = teamLeaves.filter((l) => l.status?.toLowerCase() === "approved").length;
  const rejected = teamLeaves.filter((l) => l.status?.toLowerCase() === "rejected").length;
  const recent = teamLeaves.slice(0, 5);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="welcome-banner">
        <div>
          <h2>Welcome, Manager! 👋</h2>
          <p>Here's your team's leave activity summary.</p>
        </div>
        <UserCheck size={80} className="welcome-banner-icon" />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><Users size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{teamLeaves.length}</div>
            <div className="stat-label">Total Requests</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow"><Clock size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{pending}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><CheckCircle2 size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{approved}</div>
            <div className="stat-label">Approved Leaves</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><XCircle size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{rejected}</div>
            <div className="stat-label">Rejected Leaves</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <div>
            <div className="card-title">Recent Leave Requests</div>
            <div className="card-subtitle">Latest 5 team leave requests</div>
          </div>
          <Clock size={18} color="var(--text-muted)" />
        </div>

        <div className="table-container" style={{ border: "none", borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">No leave requests found.</td>
                </tr>
              ) : (
                recent.map((leave) => (
                  <tr key={leave.leaveid}>
                    <td className="fw-600">{leave.firstname} {leave.lastname}</td>
                    <td>{formatDate(leave.startdate)}</td>
                    <td>{formatDate(leave.enddate)}</td>
                    <td style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={leave.reason}>
                      {leave.reason}
                    </td>
                    <td><StatusBadge status={leave.status} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
