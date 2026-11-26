import { Router } from "express";
import { CreateAdmin } from "../controller/Admin.controller.js";
import  authMid  from "../middleware/auth.middleware.js";
import { Admincheack } from "../middleware/admin.middleware.js";

const router = Router();

router.post("/adminlogin", CreateAdmin);
router.get("/cheackadmin", authMid, Admincheack);

export default router;
