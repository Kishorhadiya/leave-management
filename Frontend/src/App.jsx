import { useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { useAuth } from "./context/AuthContext";

const pageTitles = {
  "/admin/dashboard": "Admin Dashboard",
  "/admin/create-employee": "Create Employee / Manager",
  "/admin/manage-employees": "Manage Employees",
  "/employee/dashboard": "Dashboard",
  "/employee/apply-leave": "Apply Leave",
  "/employee/my-leaves": "My Leaves",
  "/manager/dashboard": "Dashboard",
  "/manager/create-employee": "Create Employee",
  "/manager/team-employees": "Team Employees",
  "/manager/team-leaves": "Team Leaves",
};

const App = () => {
  const { token } = useAuth();
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login";
  const title = pageTitles[pathname] || "HRMS";

  if (isLoginPage || !token) {
    return <AppRoutes />;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Navbar title={title} />
        <main className="page-content">
          <AppRoutes />
        </main>
      </div>
    </div>
  );
};

export default App;
