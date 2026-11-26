import pool from "../config/ps.config.js";

export const ApplyLeave = async (req, res) => {
  try {
    const { startdate, enddate, reason } = req.body;

    if (!startdate || !enddate || !reason) {
      return res.status(400).json({
        success: false,
        message: "startdate, enddate and reason are Required",
      });
    }

    const employee = await pool.query(
      `SELECT empid,firstname,lastname,managerid from employee where userid=$1`,
      [req.user.userid],
    );

    if (employee.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee Not Found",
      });
    }

    const { empid, firstname, lastname, managerid } = employee.rows[0];

    const result = await pool.query(
      `INSERT INTO "leave"
       (empid, startdate, enddate, status, reason, appliedon)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING *`,
      [empid, startdate, enddate, "Pending", reason],
    );

    if (managerid) {
      const manager = await pool.query(
        `SELECT userid FROM employee WHERE empid = $1`,
        [managerid],
      );

      if (manager.rows.length > 0) {
        await pool.query(
          `INSERT INTO notification (recipientid, senderid, leaveid, title, message, type, is_read)
           VALUES ($1, $2, $3, $4, $5, $6, false)`,
          [
            manager.rows[0].userid,
            req.user.userid,
            result.rows[0].leaveid,
            "New Leave Request",
            `${firstname} ${lastname} applied for leave (${startdate} to ${enddate})`,
            "leave_applied",
          ],
        );
      }
    }

    return res.status(201).json({
      success: true,
      message: "Leave Applied Successfully",
      leave: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const ApproveLeave = async (req, res) => {
  try {
    const { leaveid } = req.params;
    const { remarks, status = "Approved" } = req.body;

    if (req.user.role !== "manager") {
      return res.status(403).json({
        success: false,
        message: "Only Manager Can Approve Leave",
      });
    }

    const manager = await pool.query(
      `SELECT empid FROM employee WHERE userid = $1`,
      [req.user.userid],
    );

    if (manager.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Manager Not Found",
      });
    }
    
    const managerid = manager.rows[0].empid;
    const finalStatus = status === "Rejected" ? "Rejected" : "Approved";

    const result = await pool.query(
      `UPDATE "leave"
       SET status = $1,
           updateby = $2,
           updateon = NOW(),
           remarks = $3
       WHERE leaveid = $4
       AND status = 'Pending'
       AND empid IN (
         SELECT empid
         FROM employee
         WHERE managerid = $2
       )
       RETURNING *`,
      [finalStatus, managerid, remarks, leaveid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pending Leave Not Found or Not Your Team Member",
      });
    }

    const leaveRecord = result.rows[0];

    const empUser = await pool.query(
      `SELECT userid FROM employee WHERE empid = $1`,
      [leaveRecord.empid],
    );

    if (empUser.rows.length > 0) {
      const empUserId = empUser.rows[0].userid;
      const notifType =
        finalStatus === "Approved" ? "leave_approved" : "leave_rejected";
      const notifTitle = `Leave ${finalStatus}`;
      const notifMessage = remarks
        ? `Your leave request has been ${finalStatus}. Remarks: ${remarks}`
        : `Your leave request has been ${finalStatus}.`;

      await pool.query(
        `INSERT INTO notification (recipientid, senderid, leaveid, title, message, type, is_read)
         VALUES ($1, $2, $3, $4, $5, $6, false)`,
        [
          empUserId,
          req.user.userid,
          leaveid,
          notifTitle,
          notifMessage,
          notifType,
        ],
      );
    }

    return res.status(200).json({
      success: true,
      message: `Leave ${finalStatus} Successfully`,
      leave: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const GetTeamLeaves = async (req, res) => {
  try {
    if (req.user.role !== "manager") {
      return res.status(403).json({
        success: false,
        message: "Only Manager Can View Team Leaves",
      });
    }

    const manager = await pool.query(
      `SELECT empid FROM employee WHERE userid = $1`,
      [req.user.userid],
    );

    if (manager.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Manager Not Found",
      });
    }

    const managerid = manager.rows[0].empid;

    const result = await pool.query(
      `SELECT l.*, e.firstname, e.lastname, e.designation
       FROM "leave" l
       JOIN employee e ON l.empid = e.empid
       WHERE e.managerid = $1
       ORDER BY l.leaveid DESC`,
      [managerid],
    );

    return res.status(200).json({
      success: true,
      leaves: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const GetMyLeaves = async (req, res) => {
  try {
    const employee = await pool.query(
      `SELECT empid FROM employee WHERE userid = $1`,
      [req.user.userid],
    );

    if (employee.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee Not Found",
      });
    }

    const empid = employee.rows[0].empid;

    const result = await pool.query(
      `SELECT * FROM "leave"
       WHERE empid = $1
       ORDER BY leaveid DESC`,
      [empid],
    );

    return res.status(200).json({
      success: true,
      leaves: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
