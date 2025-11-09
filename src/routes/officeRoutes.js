import express from "express";
import { authenticate, checkPermission } from "../middleware/authMiddleware.js";
import {
  createOffice,
  getOffices,
  getOfficeById,
  updateOffice,
  deleteOffice,
} from "../controllers/officeController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Offices
 *   description: Office and branch management
 */

/**
 * @swagger
 * /offices:
 *   post:
 *     summary: Create a new office
 *     tags: [Offices]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'create_office' permission.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Headquarters"
 *               location:
 *                 type: string
 *                 example: "New York, NY"
 *     responses:
 *       201:
 *         description: Office created successfully
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'create_office' permission)
 */
router.post("/", authenticate, checkPermission("create_office"), createOffice);

/**
 * @swagger
 * /offices:
 *   get:
 *     summary: Get a list of all offices
 *     tags: [Offices]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_offices' permission.
 *     responses:
 *       200:
 *         description: A list of offices
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'view_offices' permission)
 */
router.get("/", authenticate, checkPermission("view_offices"), getOffices);

/**
 * @swagger
 * /offices/{id}:
 *   get:
 *     summary: Get a single office by its ID
 *     tags: [Offices]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_offices' permission.
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the office.
 *     responses:
 *       200:
 *         description: The office data
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'view_offices' permission)
 *       404:
 *         description: Office not found
 */
router.get(
  "/:id",
  authenticate,
  checkPermission("view_offices"),
  getOfficeById
);

/**
 * @swagger
 * /offices/{id}:
 *   put:
 *     summary: Update an existing office
 *     tags: [Offices]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'update_office' permission.
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the office to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Main Branch"
 *               location:
 *                 type: string
 *                 example: "Los Angeles, CA"
 *     responses:
 *       200:
 *         description: The updated office data
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'update_office' permission)
 *       404:
 *         description: Office not found
 */
router.put(
  "/:id",
  authenticate,
  checkPermission("update_office"),
  updateOffice
);

/**
 * @swagger
 * /offices/{id}:
 *   delete:
 *     summary: Delete an office
 *     tags: [Offices]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'delete_office' permission. This is a destructive action.
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the office to delete.
 *     responses:
 *       200:
 *         description: Office deleted successfully
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'delete_office' permission)
 *       404:
 *         description: Office not found
 */
router.delete(
  "/:id",
  authenticate,
  checkPermission("delete_office"),
  deleteOffice
);

export default router;
