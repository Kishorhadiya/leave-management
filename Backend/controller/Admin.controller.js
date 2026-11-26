import pool from "../config/ps.config.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

export const CreateAdmin = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, Password and Role are Required",
      });
    }

    const existingAdmin = await pool.query(
      "SELECT userid FROM users WHERE email = $1",
      [email],
    );

    if (existingAdmin.rows.length > 0) {
      return res.status(409).json({
        message: "Email Already Exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (email, password, role)
       VALUES ($1, $2, $3)
       RETURNING userid, email, role`,
      [email, hashedPassword, role],
    );

    const admin = result.rows[0];

    const token = jwt.sign(
      {
        userid: admin.userid,
        role: admin.role,
      },
      process.env.SECRET_KEY_1,
      {
        expiresIn: "15m",
      },
    );

    return res.status(201).json({
      success: true,
      message: "Admin Created Successfully",
      admin: result.rows[0],
      token,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};