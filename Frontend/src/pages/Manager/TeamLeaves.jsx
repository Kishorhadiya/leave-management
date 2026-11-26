import { useState, useEffect } from "react";
import { ClipboardList, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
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

const TeamLeaves = () => {
  const { token } = useAuth();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState("");
  const [modalLeaveId, setModalLeaveId] = useState(null);
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    fetchLeaves();
  }, [token]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/teamLeaves`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeaves(res.data.leaves || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch team leaves.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (leaveid, action) => {
    setModalLeaveId(leaveid);
    setModalAction(action);
    setRemarks("");
    setActionError("");
    setActionSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalLeaveId(null);
    setRemarks("");
  };

  const handleAction = async () => {
    if (!modalLeaveId) return;

    if (modalAction === "Rejected" && remarks.trim() === "") {
      setActionError("Remarks are required when rejecting a leave.");
      return;
    }

    setActionLoading(modalLeaveId);
    setActionError("");
    setActionSuccess("");

    try {
      await axios.post(
        `${API_BASE_URL}/api/v1/LeaveApprove/${modalLeaveId}`,
        { remarks, status: modalAction },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionSuccess(`Leave has been ${modalAction.toLowerCase()} successfully.`);
      setLeaves((prev) =>
        prev.map((l) =>
          String(l.leaveid) === String(modalLeaveId) ? { ...l, status: modalAction, remarks } : l
        )
      );
      closeModal();
    } catch (err) {
      setActionError(err.response?.data?.message || `Failed to ${modalAction.toLowerCase()} leave.`);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span>Loading team leaves...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Team Leaves</h1>
        <p>Review and manage your team members' leave requests.</p>
      </div>

      {error && <div className="alert alert-error"><AlertCircle size={16} /> {error}</div>}
      {actionSuccess && <div className="alert alert-success"><CheckCircle2 size={16} /> {actionSuccess}</div>}

      <div className="card" style={{ padding: 0 }}>
        <div className="card-header" style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-color)" }}>
          <div>
            <div className="card-title">Leave Requests</div>
            <div className="card-subtitle">{leaves.length} request(s)</div>
          </div>
          <ClipboardList size={18} color="var(--text-muted)" />
        </div>

        <div className="table-container" style={{ border: "none", borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Employee</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Reason</th>
                <th>Remarks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan={8} className="table-empty">No leave requests found.</td>
                </tr>
              ) : (
                leaves.map((leave, idx) => (
                  <tr key={leave.leaveid}>
                    <td className="text-muted">{idx + 1}</td>
                    <td>
                      <div className="fw-600">{leave.firstname} {leave.lastname}</div>
                    </td>
                    <td>{formatDate(leave.startdate)}</td>
                    <td>{formatDate(leave.enddate)}</td>
                    <td style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={leave.reason}>
                      {leave.reason}
                    </td>
                    <td>
                      {leave.remarks ? (
                        <span className="text-sm">{leave.remarks}</span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td><StatusBadge status={leave.status} /></td>
                    <td>
                      {leave.status?.toLowerCase() === "pending" ? (
                        <div className="td-actions">
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => openModal(leave.leaveid, "Approved")}
                            disabled={actionLoading === leave.leaveid}
                          >
                            <CheckCircle2 size={14} /> Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => openModal(leave.leaveid, "Rejected")}
                            disabled={actionLoading === leave.leaveid}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted text-sm">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div style={{ background: "var(--bg-white)", borderRadius: "var(--radius)", padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              {modalAction === "Approved" ? (
                <CheckCircle2 size={22} color="var(--success)" />
              ) : (
                <XCircle size={22} color="var(--danger)" />
              )}
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                {modalAction === "Approved" ? "Approve" : "Reject"} Leave 
              </h3>
            </div>

            <div className="form-group">
              <label className="form-label">
                Remarks {modalAction === "Rejected" ? <span style={{ color: "var(--danger)" }}>*</span> : "(optional)"}
              </label>
              <textarea
                className="form-control"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter your remarks..."
                rows={3}
              />
            </div>

            {actionError && (
              <div className="alert alert-error" style={{ marginBottom: 12 }}>
                <AlertCircle size={15} /> {actionError}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
              <button
                className={modalAction === "Approved" ? "btn btn-success" : "btn btn-danger"}
                onClick={handleAction}
                disabled={actionLoading === modalLeaveId}
              >
                {actionLoading === modalLeaveId ? (
                  <>x
                    <div className="spinner" style={{ width: 15, height: 15, borderWidth: 2 }}></div>
                    Processing...
                  </>
                ) : (
                  `Confirm ${modalAction === "Approved" ? "Approve" : "Reject"}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamLeaves;
