import express from "express";
import attendanceController from "../controllers/attendanceController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Attendance
 *   description: Attendance management
 */

/**
 * @swagger
 * /attendance:
 *   post:
 *     summary: Mark attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               gps_longitude:
 *                 type:long
 *                 example:36.8333
 *               deviceId:
 *                 type:string  
 *               shiftType:
 *                 type: string
 *                 enum: [morning, afternoon]
 *               checkType:
 *                 type: string
 *                 enum: [checkIn, checkOut]
 *               officeId:
 *                 type: string
 *               
 *               gpsLocation:
 *                 type: object
 *     responses:
 *       201:
 *         description: Attendance marked successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/", attendanceController.markAttendance);

/**
 * @swagger
 * /attendance/full-day:
 *   post:
 *     summary: Mark full day attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Full day attendance marked successfully
 *       401:
 *         description: Unauthorized
 */
router.post(
  "/full-day",
  authorize("Admin"),
  attendanceController.markFullDayAttendance
);

/**
 * @swagger
 * /attendance/absent:
 *   post:
 *     summary: Mark user as absent (Admin only)
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: User marked as absent successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
// router.post("/absent", attendanceController.markUserAbsent);

/**
 * @swagger
 * /attendance/leave:
 *   post:
 *     summary: Mark user as leave (Admin only)
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: User marked as leave successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
// router.post("/leave", attendanceController.markUserLeave);

/**
 * @swagger
 * /attendance/bulk-manual:
 *   post:
 *     summary: Bulk mark users as absent/leave (Admin only)
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               users:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     userId:
 *                       type: string
 *                     date:
 *                       type: string
 *                       format: date
 *                     status:
 *                       type: string
 *                       enum: [ABSENT, LEAVE]
 *                     reason:
 *                       type: string
 *     responses:
 *       201:
 *         description: Users marked successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
// router.post("/bulk-manual", attendanceController.bulkMarkManualAttendance);

/**
 * @swagger
 * /attendance:
 *   get:
 *     summary: Get attendance by date range
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: The start date of the range
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: The end date of the range
 *     responses:
 *       200:
 *         description: A list of attendance records
 *       401:
 *         description: Unauthorized
 */
router.get("/", attendanceController.getAll);

/**
 * @swagger
 * /attendance/today:
 *   get:
 *     summary: Get today's attendance summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Today's attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get("/today", attendanceController.getTodaysAttendanceSummary);

/**
 * @swagger
 * /attendance/{id}:
 *   get:
 *     summary: Get attendance by ID
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The attendance ID
 *     responses:
 *       200:
 *         description: The attendance record
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Attendance not found
 */
router.get("/:id", attendanceController.getAttendanceById);

/**
 * @swagger
 * /attendance/user/{userId}:
 *   get:
 *     summary: Get attendance by user ID
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     responses:
 *       200:
 *         description: A list of attendance records for the user
 *       401:
 *         description: Unauthorized
 */
router.get("/user/:userId", attendanceController.getAttendanceByUserId);

/**
 * @swagger
 * /attendance/{id}:
 *   put:
 *     summary: Update attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The attendance ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               checkInTime:
 *                 type: string
 *                 format: date-time
 *               checkOutTime:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *                 enum: [Present, Absent, Leave]
 *     responses:
 *       200:
 *         description: The updated attendance record
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Attendance not found
 */
router.put("/:id", attendanceController.updateAttendance);

/**
 * @swagger
 * /attendance/{id}:
 *   delete:
 *     summary: Delete attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The attendance ID
 *     responses:
 *       200:
 *         description: Attendance deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Attendance not found
 */
router.delete("/:id", attendanceController.deleteAttendance);

/**
 * @swagger
 * /attendance/stats/{userId}:
 *   get:
 *     summary: Get user attendance stats
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     responses:
 *       200:
 *         description: The user's attendance statistics
 *       401:
 *         description: Unauthorized
 */
router.get("/stats/:userId", attendanceController.getUserAttendanceStats);

/**
 * @swagger
 * /attendance/submit:
 *   post:
 *     summary: Submit attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Attendance submitted successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/submit", attendanceController.submitAttendance);

/**
 * @swagger
 * /attendance/weekly/{userId}/{year}/{week}:
 *   get:
 *     summary: Get weekly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *       - in: path
 *         name: week
 *         schema:
 *           type: integer
 *         required: true
 *         description: The week number
 *     responses:
 *       200:
 *         description: The weekly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/weekly/:userId/:year/:week",
  attendanceController.getWeeklySummary
);

/**
 * @swagger
 * /attendance/monthly/{userId}/{year}/{month}:
 *   get:
 *     summary: Get monthly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *       - in: path
 *         name: month
 *         schema:
 *           type: integer
 *         required: true
 *         description: The month number
 *     responses:
 *       200:
 *         description: The monthly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/monthly/:userId/:year/:month",
  attendanceController.getMonthlySummary
);

/**
 * @swagger
 * /attendance/yearly/{userId}/{year}:
 *   get:
 *     summary: Get yearly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *     responses:
 *       200:
 *         description: The yearly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get("/yearly/:userId/:year", attendanceController.getYearlySummary);

// My attendance routes (for authenticated user)

/**
 * @swagger
 * /attendance/me/attendance:
 *   get:
 *     summary: Get my attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of my attendance records
 *       401:
 *         description: Unauthorized
 */
router.get("/me/attendance", attendanceController.getMyAttendance);

/**
 * @swagger
 * /attendance/me/attendance:
 *   post:
 *     summary: Mark my attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: My attendance marked successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/attendance", attendanceController.markMyAttendance);

/**
 * @swagger
 * /attendance/me/attendance/full-day:
 *   post:
 *     summary: Mark my full day attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: My full day attendance marked successfully
 *       401:
 *         description: Unauthorized
 */
router.post(
  "/me/attendance/full-day",
  attendanceController.markMyFullDayAttendance
);

/**
 * @swagger
 * /attendance/me/weekly/{year}/{week}:
 *   get:
 *     summary: Get my weekly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *       - in: path
 *         name: week
 *         schema:
 *           type: integer
 *         required: true
 *         description: The week number
 *     responses:
 *       200:
 *         description: My weekly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get("/me/weekly/:year/:week", attendanceController.getWeeklySummary);

/**
 * @swagger
 * /attendance/me/monthly/{year}/{month}:
 *   get:
 *     summary: Get my monthly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *       - in: path
 *         name: month
 *         schema:
 *           type: integer
 *         required: true
 *         description: The month number
 *     responses:
 *       200:
 *         description: My monthly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get("/me/monthly/:year/:month", attendanceController.getMonthlySummary);

/**
 * @swagger
 * /attendance/me/yearly/{year}:
 *   get:
 *     summary: Get my yearly summary
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: year
 *         schema:
 *           type: integer
 *         required: true
 *         description: The year
 *     responses:
 *       200:
 *         description: My yearly attendance summary
 *       401:
 *         description: Unauthorized
 */
router.get("/me/yearly/:year", attendanceController.getYearlySummary);

export default router;
