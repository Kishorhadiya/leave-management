import {
  GetAllEmp,
  CreateEmp,
  SingleEmp,
  UpdateEmp,
  DeleteEmp,
} from "../controller/employee.controller.js";
import express from "express";

const Emprouter = express.Router();

Emprouter.get("/Allemployee", GetAllEmp);
Emprouter.get("/singlemp/:id", SingleEmp);
Emprouter.post("/createemployee", CreateEmp);
Emprouter.post("/employeeupdate/:id", UpdateEmp);
Emprouter.post("/employeedelete/:id", DeleteEmp);

export default Emprouter;
