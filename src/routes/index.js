import express from "express";
const router = express.Router();
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import roleRoutes from "./roleRoutes.js";
import officeRoutes from "./officeRoutes.js";
import permissionRoutes from "./permissionRoutes.js";
import employeeRoutes from "./employeeRoutes.js";
import attendanceRoutes from "./attendanceRoutes.js";
import fileRoutes from "./fileRoutes.js";
import letterRoutes from "./letterRoutes.js";

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/roles", roleRoutes);
router.use("/offices", officeRoutes);
router.use("/permissions", permissionRoutes);
router.use("/employees", employeeRoutes);
router.use("/attendance", attendanceRoutes);
router.use("/file-upload", fileRoutes);
router.use("/letters", letterRoutes);

export default router;
