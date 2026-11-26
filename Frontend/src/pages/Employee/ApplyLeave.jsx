import { useState } from "react";
import { FilePlus, AlertCircle, CheckCircle2 } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const ApplyLeave = () => {
  const { token } = useAuth();

  const [form, setForm] = useState({ startdate: "", enddate: "", reason: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.enddate < form.startdate) {
      setError("End date cannot be before start date.");
      return;
    }
    
    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/v1/leaveApply`,
        { startdate: form.startdate, enddate: form.enddate, reason: form.reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccessMsg(res.data.message || "Leave applied successfully!");
      setForm({ startdate: "", enddate: "", reason: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to apply leave. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div>
      <div className="page-header">
        <h1>Apply for Leave</h1>
        <p>Fill in the form below to submit a new leave request.</p>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div className="card-header">
          <div className="card-title">New Leave Request</div>
          <FilePlus size={18} color="var(--text-muted)" />
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {successMsg && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Start Date <span>*</span></label>
            <input
              type="date"
              name="startdate"
              className="form-control"
              value={form.startdate}
              onChange={handleChange}
              min={today}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date <span>*</span></label>
            <input
              type="date"
              name="enddate"
              className="form-control"
              value={form.enddate}
              onChange={handleChange}
              min={form.startdate || today}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Reason <span>*</span></label>
            <textarea
              name="reason"
              className="form-control"
              placeholder="Describe the reason for your leave..."
              value={form.reason}
              onChange={handleChange}
              rows={4}
              required
            />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 15, height: 15, borderWidth: 2 }}></div>
                  Submitting...
                </>
              ) : (
                <>
                  <FilePlus size={16} />
                  Apply Leave
                </>
              )}
            </button>
            <button
              type="reset"
              className="btn btn-secondary"
              onClick={() => { setForm({ startdate: "", enddate: "", reason: "" }); setError(""); setSuccessMsg(""); }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;
