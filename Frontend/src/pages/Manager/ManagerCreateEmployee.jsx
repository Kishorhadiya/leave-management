import { useState } from "react";
import { UserPlus, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const ManagerCreateEmployee = () => {
  const { user, token } = useAuth();

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    designation: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const allRes = await axios.get(`${API_BASE_URL}/api/v1/Allemployee`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const all = allRes.data.employee || [];
      const myRecord = all.find((e) => String(e.userid) === String(user.userid));

      if (!myRecord) {
        setError("Could not find your manager record. Please contact admin.");
        setLoading(false);
        return;
      }

      const payload = {
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        designation: form.designation.trim(),
        email: form.email.trim(),
        password: form.password,
        role: "employee",
        managerid: myRecord.empid,
      };

      await axios.post(`${API_BASE_URL}/api/v1/createemployee`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess(`Employee "${form.firstname} ${form.lastname}" created successfully under your team!`);
      setForm({ firstname: "", lastname: "", designation: "", email: "", password: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create employee. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Create Employee</h1>
        <p>Add a new employee directly to your team.</p>
      </div>

      <div className="card" style={{ maxWidth: 580 }}>
        <div className="card-header">
          <div>
            <div className="card-title">New Employee Details</div>
            <div className="card-subtitle">This employee will be assigned to your team automatically.</div>
          </div>
          <UserPlus size={18} color="var(--text-muted)" />
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label className="form-label">First Name <span>*</span></label>
              <input
                type="text"
                name="firstname"
                className="form-control"
                placeholder="Enter First Name"
                value={form.firstname}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name <span>*</span></label>
              <input
                type="text"
                name="lastname"
                className="form-control"
                placeholder="Enter Last Name"
                value={form.lastname}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Designation <span>*</span></label>
            <input
              type="text"
              name="designation"
              className="form-control"
              placeholder="Enter Your Designation"
              value={form.designation}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address <span>*</span></label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter Your Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password <span>*</span></label>
            <div className="input-wrapper">
              <input
                type={showPass ? "text" : "password"}
                name="password"
                className="form-control"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
              <button
                type="button"
                className="input-toggle-btn"
                onClick={() => setShowPass((v) => !v)}
                tabIndex={-1}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 15, height: 15, borderWidth: 2 }}></div>
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Create Employee
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setForm({ firstname: "", lastname: "", designation: "", email: "", password: "" });
                setError("");
                setSuccess("");
              }}
            >
              Clear
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManagerCreateEmployee;
