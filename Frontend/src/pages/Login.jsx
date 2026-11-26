import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Building2, AlertCircle, ShieldCheck } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config/api.js";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAdminRegister, setIsAdminRegister] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isAdminRegister) {
        const res = await axios.post(`${API_BASE_URL}/api/v1/adminlogin`, {
          email: form.email,
          password: form.password,
          role: "admin",
        });
        login(res.data.admin, res.data.token);
        navigate("/admin/dashboard");
      } else {
        const res = await axios.post(`${API_BASE_URL}/api/v1/login`, {
          email: form.email,
          password: form.password,
        });
        login(res.data.user, res.data.token);

        if (res.data.user.role === "admin") {
          navigate("/admin/dashboard");
        } else if (res.data.user.role === "manager") {
          navigate("/manager/dashboard");
        } else {
          navigate("/employee/dashboard");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isAdminRegister ? "Failed to create Admin." : "Login failed. Please check your credentials.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-logo">
          <div className="login-logo-icon">
            <Building2 size={28} />
          </div>
          <h1>HRMS</h1>
          <p>Human Resource Management System</p>
        </div>

        <div className="login-card">
          <h2>{isAdminRegister ? "Create Admin Account" : "Welcome back"}</h2>
          <p className="login-subtitle">
            {isAdminRegister
              ? "Set up an administrator account to get started"
              : "Sign in to your account to continue"}
          </p>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                Email Address <span>*</span>
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Password <span>*</span>
              </label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete={isAdminRegister ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div>
                  {isAdminRegister ? "Creating Admin..." : "Signing in..."}
                </>
              ) : (
                isAdminRegister ? "Register Admin" : "Sign In"
              )}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: "center", borderTop: "1px solid var(--border-color)", paddingTop: 14 }}>
            <button
              type="button"
              style={{
                background: "none",
                border: "none",
                color: "var(--primary)",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
              }}
              onClick={() => {
                setIsAdminRegister(!isAdminRegister);
                setError("");
              }}
            >
              <ShieldCheck size={15} />
              {isAdminRegister
                ? "Already have an account? Sign In"
                : "Need to create an Admin account? Register Admin"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;