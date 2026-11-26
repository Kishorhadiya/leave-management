import { useState, useEffect } from "react";
import { UserPlus, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const CreateEmployee = () => {
  const { token } = useAuth();
  const location = useLocation();

  const initialRole = location.state?.role || "manager";

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    designation: "",
    email: "",
    password: "",
    role: initialRole,
    managerid: "",
  });

  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingMgr, setFetchingMgr] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (location.state?.role) {
      setForm((prev) => ({ ...prev, role: location.state.role }));
    }
  }, [location.state]);

  useEffect(() => {
    if (form.role === "employee") {
      fetchManagers();
    } else {
      setManagers([]);
      setForm((prev) => ({ ...prev, managerid: "" }));
    }
  }, [form.role]);

  const fetchManagers = async () => {
    setFetchingMgr(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/Allemployee`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const mgrs = (res.data.employee || []).filter(
        (e) => e.role === "manager" || (!e.managerid && e.role !== "employee")
      );
      setManagers(mgrs);
    } catch (err) {
      console.error("Failed to fetch managers", err);
    } finally {
      setFetchingMgr(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleRoleChange = (newRole) => {
    setForm((prev) => ({ ...prev, role: newRole, managerid: "" }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (form.role === "employee" && !form.managerid) {
      setError("Please select a manager for the employee.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        designation: form.designation.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        managerid: form.role === "employee" && form.managerid ? form.managerid : null,
      };

      await axios.post(`${API_BASE_URL}/api/v1/createemployee`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess(
        `${form.role === "manager" ? "Manager" : "Employee"} "${form.firstname} ${form.lastname}" created successfully!`
      );

      setForm({
        firstname: "",
        lastname: "",
        designation: "",
        email: "",
        password: "",
        role: form.role,
        managerid: "",
      });

      if (form.role === "manager") fetchManagers();
    } catch (err) {
      const backendMsg = err.response?.data?.message;
      setError(backendMsg || "Failed to create. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Create Employee / Manager</h1>
        <p>Add a new manager or employee to the system.</p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
        <button
          type="button"
          className={form.role === "manager" ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => handleRoleChange("manager")}
        >
          Create Manager
        </button>
        <button
          type="button"
          className={form.role === "employee" ? "btn btn-primary" : "btn btn-secondary"}
          onClick={() => handleRoleChange("employee")}
        >
          Create Employee
        </button>
      </div>

      <div className="card" style={{ maxWidth: 580 }}>
        <div className="card-header">
          <div>
            <div className="card-title">
              {form.role === "manager" ? "New Manager Details" : "New Employee Details"}
            </div>
            <div className="card-subtitle">
              {form.role === "manager"
                ? "Managers can approve or reject team leaves."
                : "Employees must be assigned to an existing manager."}
            </div>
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
          <div className="form-group">
            <label className="form-label">Role <span>*</span></label>
            <select
              name="role"
              className="form-control"
              value={form.role}
              onChange={(e) => handleRoleChange(e.target.value)}
              required
            >
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="form-group">
              <label className="form-label">First Name <span>*</span></label>
              <input
                type="text"
                name="firstname"
                className="form-control"
                placeholder="Enter First Name "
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
                placeholder="Enter Last Name "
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
              placeholder={form.role === "manager" ? "Enter Designation" : "Enter Designation"}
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

          {form.role === "employee" && (
            <div className="form-group">
              <label className="form-label">
                Assign Manager <span>*</span>
              </label>
              {fetchingMgr ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0" }}>
                  <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div>
                  <span className="text-muted">Loading managers...</span>
                </div>
              ) : (
                <select
                  name="managerid"
                  className="form-control"
                  value={form.managerid}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Select a Manager --</option>
                  {managers.map((mgr) => (
                    <option key={mgr.empid} value={mgr.empid}>
                      {mgr.firstname} {mgr.lastname} ({mgr.designation || "Manager"})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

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
                  Create {form.role === "manager" ? "Manager" : "Employee"}
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setForm({ firstname: "", lastname: "", designation: "", email: "", password: "", role: form.role, managerid: "" });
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

export default CreateEmployee;
