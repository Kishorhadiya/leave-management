import { useState, useEffect } from "react";
import { Users, UserCheck, UserPlus, Briefcase, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const AdminDashboard = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/Allemployee`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEmployees(res.data.employee || []);
      } catch (err) {
        console.error("Admin dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const managers = employees.filter((e) => e.role === "manager" || (!e.managerid && e.role !== "employee"));
  const empOnly = employees.filter((e) => e.role === "employee" || e.managerid);
  const recent = [...employees].reverse().slice(0, 6);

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
          <h2>Admin Dashboard 👋</h2>
          <p>Manage employees and managers from one place.</p>
        </div>
        <TrendingUp size={80} className="welcome-banner-icon" />
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Users size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{employees.length}</div>
            <div className="stat-label">Total Records</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <UserCheck size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{managers.length}</div>
            <div className="stat-label">Managers</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">
            <Briefcase size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value">{empOnly.length}</div>
            <div className="stat-label">Employees</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">
            <UserPlus size={22} />
          </div>
          <div className="stat-info">
            <div className="stat-value" style={{ fontSize: 16, marginTop: 4 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => navigate("/admin/create-employee", { state: { role: "manager" } })}
                style={{ marginBottom: 4 }}
              >
                + Manager
              </button>
              <br />
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => navigate("/admin/create-employee", { state: { role: "employee" } })}
              >
                + Employee
              </button>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button className="btn btn-primary" onClick={() => navigate("/admin/create-employee")}>
          <UserPlus size={16} />
          Create New Employee / Manager
        </button>
        <button className="btn btn-secondary" onClick={() => navigate("/admin/manage-employees")}>
          <Users size={16} />
          Manage All Employees
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <div>
            <div className="card-title">Recently Added</div>
            <div className="card-subtitle">Latest 6 records</div>
          </div>
          <Users size={18} color="var(--text-muted)" />
        </div>
        <div className="table-container" style={{ border: "none", borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Role</th>
                <th>Manager ID</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">No records found.</td>
                </tr>
              ) : (
                recent.map((emp) => (
                  <tr key={emp.empid}>
                    <td>
                      <span className="badge badge-employee">#{emp.empid}</span>
                    </td>
                    <td className="fw-600">{emp.firstname} {emp.lastname}</td>
                    <td>{emp.designation || "-"}</td>
                    <td>
                      <span className={emp.role === "manager" || (!emp.managerid && emp.role !== "employee") ? "badge badge-manager" : "badge badge-employee"}>
                        {emp.role ? emp.role.charAt(0).toUpperCase() + emp.role.slice(1) : (emp.managerid ? "Employee" : "Manager")}
                      </span>
                    </td>
                    <td>
                      {emp.managerid ? `#${emp.managerid}` : <span className="text-muted">-</span>}
                    </td>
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

export default AdminDashboard;
