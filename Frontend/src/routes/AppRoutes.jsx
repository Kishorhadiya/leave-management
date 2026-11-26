import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

import Login from "../pages/Login";

import AdminDashboard from "../pages/Admin/AdminDashboard";
import CreateEmployee from "../pages/Admin/CreateEmployee";
import ManageEmployees from "../pages/Admin/ManageEmployees";

import EmployeeDashboard from "../pages/Employee/EmployeeDashboard";
import ApplyLeave from "../pages/Employee/ApplyLeave";
import MyLeaves from "../pages/Employee/MyLeaves";

import ManagerDashboard from "../pages/Manager/ManagerDashboard";
import TeamEmployees from "../pages/Manager/TeamEmployees";
import TeamLeaves from "../pages/Manager/TeamLeaves";
import ManagerCreateEmployee from "../pages/Manager/ManagerCreateEmployee";

const RootRedirect = () => {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === "manager") return <Navigate to="/manager/dashboard" replace />;
  return <Navigate to="/employee/dashboard" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />

    <Route path="/admin/dashboard" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/create-employee" element={<ProtectedRoute allowedRole="admin"><CreateEmployee /></ProtectedRoute>} />
    <Route path="/admin/manage-employees" element={<ProtectedRoute allowedRole="admin"><ManageEmployees /></ProtectedRoute>} />

    <Route path="/employee/dashboard" element={<ProtectedRoute allowedRole="employee"><EmployeeDashboard /></ProtectedRoute>} />
    <Route path="/employee/apply-leave" element={<ProtectedRoute allowedRole="employee"><ApplyLeave /></ProtectedRoute>} />
    <Route path="/employee/my-leaves" element={<ProtectedRoute allowedRole="employee"><MyLeaves /></ProtectedRoute>} />

    <Route path="/manager/dashboard" element={<ProtectedRoute allowedRole="manager"><ManagerDashboard /></ProtectedRoute>} />
    <Route path="/manager/team-employees" element={<ProtectedRoute allowedRole="manager"><TeamEmployees /></ProtectedRoute>} />
    <Route path="/manager/team-leaves" element={<ProtectedRoute allowedRole="manager"><TeamLeaves /></ProtectedRoute>} />
    <Route path="/manager/create-employee" element={<ProtectedRoute allowedRole="manager"><ManagerCreateEmployee /></ProtectedRoute>} />

    <Route path="*" element={<RootRedirect />} />
  </Routes>
);

export default AppRoutes;
