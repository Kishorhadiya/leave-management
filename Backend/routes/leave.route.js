import {
  ApplyLeave,
  ApproveLeave,
  GetMyLeaves,
  GetTeamLeaves,
} from "../controller/leave.controller.js";
import express from "express";
import  authMid  from "../middleware/auth.middleware.js";

const Leaves = express.Router();

Leaves.post("/leaveApply", authMid, ApplyLeave);
Leaves.post("/LeaveApprove/:leaveid", authMid, ApproveLeave);
Leaves.get("/myLeaves", authMid, GetMyLeaves);
Leaves.get("/teamLeaves", authMid, GetTeamLeaves);

export default Leaves;
