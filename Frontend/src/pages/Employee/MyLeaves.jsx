import { useState, useEffect } from "react";
import { CalendarDays, AlertCircle } from "lucide-react";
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

const MyLeaves = () => {
  const { token } = useAuth();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/myLeaves`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLeaves(res.data.leaves || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch leave history.");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaves();
  }, [token]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span>Loading leaves...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>My Leaves</h1>
        <p>View all your leave requests and their current status.</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <div>
            <div className="card-title">Leave History</div>
            <div className="card-subtitle">{leaves.length} total request(s)</div>
          </div>
          <CalendarDays size={18} color="var(--text-muted)" />
        </div>

        <div className="table-container" style={{ border: "none", borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                {/* <th>#</th>
                <th>Leave ID</th> */}
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-empty">No leave requests found.</td>
                </tr>
              ) : (
                leaves.map((leave, idx) => (
                  <tr key={leave.leaveid}>
                    {/* <td className="text-muted">{idx + 1}</td>
                    <td className="fw-600">#{leave.leaveid}</td> */}
                    <td>{formatDate(leave.startdate)}</td>
                    <td>{formatDate(leave.enddate)}</td>
                    <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={leave.reason}>
                      {leave.reason}
                    </td>
                    <td>{formatDate(leave.appliedon)}</td>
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

export default MyLeaves;
