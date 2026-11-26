import pool from "../config/ps.config.js";

export const GetNotification = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM notification WHERE recipientid = $1 ORDER BY created_at DESC`,
      [req.user.userid],
    );

    return res.status(200).json({
      success: true,
      message: "Notifications Found Successfully",
      notifications: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const MarksRead = async (req, res) => {
  try {
    const { notificationid } = req.params;

    if (!notificationid) {
      return res.status(400).json({
        success: false,
        message: "Notification ID is required",
      });
    }

    const result = await pool.query(
      `UPDATE notification SET is_read = true WHERE notificationid = $1 AND recipientid = $2 RETURNING *;`,
      [notificationid, req.user.userid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification Marked as Read",
      notification: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const AllNotificationRead = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notification SET is_read = true WHERE recipientid = $1 AND is_read = false RETURNING *;`,
      [req.user.userid],
    );

    return res.status(200).json({
      success: true,
      message: "All Notifications Marked as Read",
      notifications: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
