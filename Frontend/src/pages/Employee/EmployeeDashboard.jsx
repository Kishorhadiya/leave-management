import { useState, useEffect } from "react";
import { CalendarDays, Clock, CheckCircle2, XCircle, User, Briefcase, Mail, Hash } from "lucide-react";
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

const EmployeeDashboard = () => {
  const { user, token } = useAuth();

  const [empInfo, setEmpInfo] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, leaveRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/v1/singlemp/${user.empid || user.userid}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${API_BASE_URL}/api/v1/myLeaves`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setEmpInfo(empRes.data.employee);
        setLeaves(leaveRes.data.leaves || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setEmpInfo({ firstname: "Employee", lastname: "", designation: "Staff", empid: user?.userid || "-" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, token]);

  const total = leaves.length;
  const pending = leaves.filter((l) => l.status?.toLowerCase() === "pending").length;
  const approved = leaves.filter((l) => l.status?.toLowerCase() === "approved").length;
  const rejected = leaves.filter((l) => l.status?.toLowerCase() === "rejected").length;
  const recent = leaves.slice(0, 5);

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
          <h2>Welcome, {empInfo ? `${empInfo.firstname} ${empInfo.lastname}`.trim() : user?.email}! 👋</h2>
          <p>Here's your leave summary and recent activity.</p>
        </div>
        <User size={80} className="welcome-banner-icon" />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><CalendarDays size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Total Leaves</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow"><Clock size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{pending}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><CheckCircle2 size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{approved}</div>
            <div className="stat-label">Approved</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><XCircle size={22} /></div>
          <div className="stat-info">
            <div className="stat-value">{rejected}</div>
            <div className="stat-label">Rejected</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {empInfo && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">My Information</div>
                <div className="card-subtitle">Your profile details</div>
              </div>
              <User size={18} color="var(--text-muted)" />
            </div>
            <div className="info-grid">
              <div className="info-item">
                <label><User size={12} style={{ display: "inline", marginRight: 4 }} />First Name</label>
                <p>{empInfo.firstname || "-"}</p>
              </div>
              <div className="info-item">
                <label><User size={12} style={{ display: "inline", marginRight: 4 }} />Last Name</label>
                <p>{empInfo.lastname || "-"}</p>
              </div>
              <div className="info-item">
                <label><Briefcase size={12} style={{ display: "inline", marginRight: 4 }} />Designation</label>
                <p>{empInfo.designation || "-"}</p>
              </div>
              <div className="info-item">
                <label><Hash size={12} style={{ display: "inline", marginRight: 4 }} />Employee ID</label>
                <p>{empInfo.empid || "-"}</p>
              </div>
              <div className="info-item" style={{ gridColumn: "1 / -1" }}>
                <label><Mail size={12} style={{ display: "inline", marginRight: 4 }} />Email</label>
                <p>{user?.email || "-"}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Leave Requests</div>
              <div className="card-subtitle">Your latest 5 leave requests</div>
            </div>
            <CalendarDays size={18} color="var(--text-muted)" />
          </div>
          {recent.length === 0 ? (
            <p className="text-muted" style={{ textAlign: "center", padding: "24px 0" }}>No leave requests found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((leave) => (
                    <tr key={leave.leaveid}>
                      <td>{formatDate(leave.startdate)}</td>
                      <td>{formatDate(leave.enddate)}</td>
                      <td style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {leave.reason}
                      </td>
                      <td><StatusBadge status={leave.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
