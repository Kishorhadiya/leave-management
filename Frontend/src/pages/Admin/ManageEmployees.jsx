import { useState, useEffect } from "react";
import {
  Users,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api.js";

const ManageEmployees = () => {
  const { token } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [editModal, setEditModal] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [editForm, setEditForm] = useState({
    firstname: "",
    lastname: "",
    designation: "",
    managerid: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/Allemployee`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(res.data.employee || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employees.");
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (emp) => {
    setEditEmp(emp);
    setEditForm({
      firstname: emp.firstname || "",
      lastname: emp.lastname || "",
      designation: emp.designation || "",
      managerid: emp.managerid || "",
    });
    setEditError("");
    setEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
    setEditError("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError("");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/v1/employeeupdate/${editEmp.empid}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.empid === editEmp.empid ? { ...emp, ...res.data.employee } : emp,
        ),
      );
      setSuccessMsg(
        `"${editForm.firstname} ${editForm.lastname}" updated successfully.`,
      );
      setEditModal(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setEditError(err.response?.data?.message || "Update failed.");
    } finally {
      setEditLoading(false);
    }
  };

  const openDelete = (emp) => {
    setDeleteTarget(emp);
    setDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await axios.post(
        `${API_BASE_URL}/api/v1/employeedelete/${deleteTarget.empid}`,
        { empid: deleteTarget.empid },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setEmployees((prev) =>
        prev.filter((e) => e.empid !== deleteTarget.empid),
      );
      setSuccessMsg(
        `"${deleteTarget.firstname} ${deleteTarget.lastname}" deleted.`,
      );
      setDeleteModal(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed.");
      setDeleteModal(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const managers = employees.filter(
    (e) => e.role === "manager" || (!e.managerid && e.role !== "employee"),
  );

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <span>Loading employees...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Manage Employees</h1>
        <p>View, edit, or delete employees and managers.</p>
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

      <div className="card" style={{ padding: 0 }}>
        <div
          className="card-header"
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-color)",
          }}
        >
          <div>
            <div className="card-title">All Records</div>
            <div className="card-subtitle">
              {employees.length} record(s) found
            </div>
          </div>
          <Users size={18} color="var(--text-muted)" />
        </div>

        <div
          className="table-container"
          style={{ border: "none", borderRadius: 0 }}
        >
          <table>
            <thead>
              <tr>
                {/* <th>#</th>
                <th>Emp ID</th> */}
                <th>Name</th>
                <th>Designation</th>
                <th>Role</th>
                <th>Manager Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((emp, idx) => (
                  <tr key={emp.empid}>
                    {/* <td className="text-muted">{idx + 1}</td> */}
                    {/* <td>
                      <span className="badge badge-employee">#{emp.empid}</span>
                    </td> */}
                    <td className="fw-600">
                      {emp.firstname} {emp.lastname}
                    </td>
                    <td>{emp.designation || "-"}</td>
                    <td>
                      <span
                        className={
                          emp.role === "manager" ||
                          (!emp.managerid && emp.role !== "employee")
                            ? "badge badge-manager"
                            : "badge badge-employee"
                        }
                      >
                        {emp.role
                          ? emp.role.charAt(0).toUpperCase() + emp.role.slice(1)
                          : emp.managerid
                            ? "Employee"
                            : "Manager"}
                      </span>
                    </td>
                    {/* <td>
                      {emp.managerid ? `#${emp.managerid}` : <span className="text-muted">-</span>}
                    </td> */}

                    <td>
                      {emp.role === "manager" ? (
                        <span className="text-muted">-</span>
                      ) : emp.manager_name && emp.manager_name.trim() !== "" ? (
                        <span className="fw-600">{emp.manager_name}</span>
                      ) : (
                        <span className="text-muted">Not Assigned</span>
                      )}
                    </td>
                    <td>
                      <div className="td-actions">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(emp)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => openDelete(emp)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            zIndex: 999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditModal(false);
          }}
        >
          <div
            style={{
              background: "var(--bg-white)",
              borderRadius: "var(--radius)",
              padding: 28,
              width: "100%",
              maxWidth: 480,
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>
                Edit — {editEmp?.firstname} {editEmp?.lastname}
              </h3>
              <button className="btn-icon" onClick={() => setEditModal(false)}>
                <X size={18} />
              </button>
            </div>

            {editError && (
              <div className="alert alert-error">
                <AlertCircle size={15} /> {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div className="form-group">
                  <label className="form-label">
                    First Name <span>*</span>
                  </label>
                  <input
                    type="text"
                    name="firstname"
                    className="form-control"
                    value={editForm.firstname}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    name="lastname"
                    className="form-control"
                    value={editForm.lastname}
                    onChange={handleEditChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Designation</label>
                <input
                  type="text"
                  name="designation"
                  className="form-control"
                  value={editForm.designation}
                  onChange={handleEditChange}
                />
              </div>

              {editEmp?.managerid && (
                <div className="form-group">
                  <label className="form-label">Manager ID</label>
                  <select
                    name="managerid"
                    className="form-control"
                    value={editForm.managerid}
                    onChange={handleEditChange}
                  >
                    <option value="">-- No Manager --</option>
                    {managers.map((mgr) => (
                      <option key={mgr.empid} value={mgr.empid}>
                        #{mgr.empid} — {mgr.firstname} {mgr.lastname}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  justifyContent: "flex-end",
                  marginTop: 8,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={editLoading}
                >
                  {editLoading ? (
                    <>
                      <div
                        className="spinner"
                        style={{ width: 15, height: 15, borderWidth: 2 }}
                      ></div>
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModal && deleteTarget && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            zIndex: 999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteModal(false);
          }}
        >
          <div
            style={{
              background: "var(--bg-white)",
              borderRadius: "var(--radius)",
              padding: 28,
              width: "100%",
              maxWidth: 400,
              boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <Trash2 size={22} color="var(--danger)" />
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Confirm Delete</h3>
            </div>
            <p
              style={{
                color: "var(--text-secondary)",
                marginBottom: 20,
                fontSize: 14,
              }}
            >
              Are you sure you want to delete{" "}
              <strong>
                {deleteTarget.firstname} {deleteTarget.lastname}
              </strong>{" "}
              (Emp #{deleteTarget.empid})? This action cannot be undone.
            </p>
            <div
              style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}
            >
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <>
                    <div
                      className="spinner"
                      style={{ width: 15, height: 15, borderWidth: 2 }}
                    ></div>
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} /> Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageEmployees;
