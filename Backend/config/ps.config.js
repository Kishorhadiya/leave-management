import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.POSTGRESS_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const DBConnect = async () => {
  try {
    const client = await pool.connect();
    
    console.log("PostgreSQL is connected..");

    client.release();
  } catch (error) {
    console.error("PostgreSQL connection error:", error.message);
  }
};

export default pool;
