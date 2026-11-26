import { useState, useEffect } from "react";
import { Users, AlertCircle, Hash, Briefcase } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const TeamEmployees = () => {
  const { user, token } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/Allemployee`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const all = res.data.employee || [];
        const myEmp = all.find((e) => String(e.userid) === String(user.userid));
        const teamOnly = myEmp
          ? all.filter((e) => String(e.managerid) === String(myEmp.empid))
          : [];
        setEmployees(teamOnly);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch team employees.");
      } finally {
        setLoading(false);
      }
    };
    fetchEmployees();
  }, [token, user]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span>Loading team...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Team Employees</h1>
        <p>View all employees under your management.</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <div>
            <div className="card-title">My Team</div>
            <div className="card-subtitle">{employees.length} employee(s) in your team</div>
          </div>
          <Users size={18} color="var(--text-muted)" />
        </div>

        <div className="table-container" style={{ border: "none", borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                {/* <th>#</th>
                <th>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Hash size={12} /> Emp ID
                  </span>
                </th> */}
                <th>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Users size={12} /> Employee Name
                  </span>
                </th>
                <th>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Briefcase size={12} /> Designation
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={4} className="table-empty">No employees found in your team.</td>
                </tr>
              ) : (
                employees.map((emp, idx) => (
                  <tr key={emp.empid}>
                    {/* <td className="text-muted">{idx + 1}</td>
                    <td>
                      <span className="badge badge-employee">#{emp.empid}</span>
                    </td> */}
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                        {emp.firstname} {emp.lastname}
                      </div>
                    </td>
                    <td>{emp.designation || "-"}</td>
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

export default TeamEmployees;
