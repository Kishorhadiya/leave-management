import pool from "../config/ps.config.js";
import bcrypt from "bcrypt";

export const GetAllEmp = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        e.empid,
        e.userid,
        e.firstname,
        e.lastname,
        e.designation,
        e.managerid,
        u.email,
        u.role,
        CONCAT(m.firstname,' ', m.lastname) AS manager_name
      FROM employee e
      LEFT JOIN users u ON e.userid = u.userid
      LEFT JOIN employee m ON e.managerid = m.empid
      ORDER BY e.empid ASC
    `);

    return res.status(200).json({
      success: true,
      message: "All Employees Found Successfully",
      employee: result.rows,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const CreateEmp = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      firstname,
      lastname,
      designation,
      managerid,
      email,
      password,
      role,
    } = req.body;

    const normalizedRole = role ? role.toString().trim().toLowerCase() : "";

    if (!["employee", "manager"].includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: `Role must be employee or manager (received: '${role}')`,
      });
    }

    const checkEmail = await client.query(
      `SELECT userid FROM users WHERE email = $1`,
      [email],
    );

    if (checkEmail.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email Already Exists",
      });
    }

    if (normalizedRole === "employee" && managerid) {
      const manager = await client.query(
        `SELECT employee.empid
         FROM employee
         JOIN users ON employee.userid = users.userid
         WHERE employee.empid = $1
         AND users.role = 'manager'`,
        [managerid],
      );

      if (manager.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Manager Not Found",
        });
      }
    }

    await client.query("BEGIN");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await client.query(
      `INSERT INTO users (email, password, role)
       VALUES ($1, $2, $3)
       RETURNING userid`,
      [email, hashedPassword, normalizedRole],
    );

    const userid = user.rows[0].userid;

    const result = await client.query(
      `INSERT INTO employee
       (userid, firstname, lastname, designation, managerid)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userid, firstname, lastname, designation, normalizedRole === "employee" && managerid ? managerid : null],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Employee Created Successfully",
      employee: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
};

export const SingleEmp = async (req, res) => {
  try {
    const empid = req.params.id || req.params.empid;

    const result = await pool.query(
      `SELECT e.*, u.email, u.role
       FROM employee e
       LEFT JOIN users u ON e.userid = u.userid
       WHERE e.empid = $1 OR e.userid = $1`,
      [empid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee Found",
      employee: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const UpdateEmp = async (req, res) => {
  try {
    const empid = req.params.id || req.params.empid;
    const { firstname, lastname, designation, managerid } = req.body;

    const result = await pool.query(
      `UPDATE employee 
       SET firstname = $1, lastname = $2, designation = $3, managerid = $4 
       WHERE empid = $5 
       RETURNING *`,
      [firstname, lastname, designation, managerid || null, empid],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Employee not found..",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee Updated Successfully",
      employee: result.rows[0],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const DeleteEmp = async (req, res) => {
  const client = await pool.connect();

  try {
    const empid = req.body.empid || req.params.id || req.params.empid;

    if (!empid) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is Required",
      });
    }

    await client.query("BEGIN");

    await client.query(`DELETE FROM "leave" WHERE empid = $1`, [empid]);
    await client.query(`UPDATE "leave" SET updateby = NULL WHERE updateby = $1`, [empid]);
    await client.query(`UPDATE employee SET managerid = NULL WHERE managerid = $1`, [empid]);

    const result = await client.query(
      `DELETE FROM employee WHERE empid = $1 RETURNING *`,
      [empid],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Employee Not Found",
      });
    }

    const deletedEmployee = result.rows[0];

    if (deletedEmployee.userid) {
      await client.query(`DELETE FROM users WHERE userid = $1`, [deletedEmployee.userid]);
    }

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Employee Deleted Successfully",
      employee: deletedEmployee,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
};
