import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import API_BASE_URL from "../config/api.js";

const NotificationDropdown = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [show, setShow] = useState(false);

  const getNotifications = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data.Notification || res.data.notifications || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getNotifications();
  }, [token]);

  const markAllRead = async () => {
    try {
      await axios.patch(
        `${API_BASE_URL}/api/v1/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      getNotifications();
    } catch (err) {
      console.log(err);
    }
  };

  const markOneRead = async (id) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/api/v1/read/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      getNotifications();
    } catch (err) {
      console.log(err);
    }
  };

  const handleClick = (item) => {
    if (!item.is_read) {
      markOneRead(item.notificationid);
    }
    setShow(false);

    if (user?.role === "manager") {
      navigate("/manager/team-leaves");
    } else if (user?.role === "employee") {
      navigate("/employee/my-leaves");
    }
  };

  const unreadList = notifications.filter((item) => !item.is_read);

  return (
    <div className="notification-wrapper">
      <button
        type="button"
        className="notification-bell-btn"
        onClick={() => setShow(!show)}
      >
        <Bell size={20} />
        {unreadList.length > 0 && (
          <span className="notification-badge">{unreadList.length}</span>
        )}
      </button>

      {show && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <h4>Notifications</h4>
            {unreadList.length > 0 && (
              <button
                type="button"
                className="mark-all-btn"
                onClick={markAllRead}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <p className="no-notifications">No notifications</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.notificationid}
                  className={`notification-item ${!item.is_read ? "unread" : ""}`}
                  onClick={() => handleClick(item)}
                >
                  <p className="notification-msg">{item.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
