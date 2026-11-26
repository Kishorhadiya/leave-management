import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { DBConnect } from "./config/ps.config.js";
import router from "./routes/Admin.route.js";
import Emprouter from "./routes/employee.route.js";
import Leaves from "./routes/leave.route.js";
import authRouter from "./routes/auth.route.js";
import Notification from "./routes/notification.route.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://leave-management-frotend.onrender.com",
  process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.replace(/\/+$/, "")
    : null,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith(".onrender.com") ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Cookie",
      "X-Requested-With",
      "Accept",
    ],
    optionsSuccessStatus: 200,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Server is running..");
});

DBConnect();

app.use("/api/v1", router);
app.use("/api/v1", Emprouter);
app.use("/api/v1", Leaves);
app.use("/api/v1", authRouter);
app.use("/api/v1", Notification);

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`server is running on port ${PORT}`);
});
