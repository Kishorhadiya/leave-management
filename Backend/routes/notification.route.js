import express from "express";
import {
  GetNotification,
  MarksRead,
  AllNotificationRead,
} from "../controller/notification.controller.js";
import authMid from "../middleware/auth.middleware.js";

const Notification = express.Router();

Notification.get("/", authMid, GetNotification);
Notification.patch("/read-all", authMid, AllNotificationRead);
Notification.patch("/read/:notificationid", authMid, MarksRead);

export default Notification;
