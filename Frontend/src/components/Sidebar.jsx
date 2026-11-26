import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, CalendarCheck, FilePlus, ClipboardList, Building2, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/create-employee", label: "Create Member", icon: UserPlus },
  { to: "/admin/manage-employees", label: "Manage Staff", icon: Users },
];

const employeeLinks = [
  { to: "/employee/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/employee/apply-leave", label: "Apply Leave", icon: FilePlus },
  { to: "/employee/my-leaves", label: "My Leaves", icon: CalendarCheck },
];

const managerLinks = [
  { to: "/manager/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/manager/create-employee", label: "Create Employee", icon: UserPlus },
  { to: "/manager/team-employees", label: "Team Employees", icon: Users },
  { to: "/manager/team-leaves", label: "Team Leaves", icon: ClipboardList },
];

const Sidebar = () => {
  const { user } = useAuth();
  const links =
    user?.role === "admin" ? adminLinks : user?.role === "manager" ? managerLinks : employeeLinks;

  const roleLabel =
    user?.role === "admin" ? "Admin Portal" : user?.role === "manager" ? "Manager Portal" : "Employee Portal";

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Building2 size={20} />
        </div>
        <div>
          <h2>HRMS</h2>
          <span>{roleLabel}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Menu</p>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
