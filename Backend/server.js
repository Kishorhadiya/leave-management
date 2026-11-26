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

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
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
app.listen(process.env.PORT, () => {
  console.log(`server is running ${process.env.PORT}`);
});
