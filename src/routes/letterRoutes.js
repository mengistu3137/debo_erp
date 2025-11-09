import express from "express";
import { authenticate, checkPermission } from "../middleware/authMiddleware.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import {
  createLetter,
  getLetters,
  getLetterById,
  updateLetter,
  deleteLetter,
  sendLetterForApproval,
  approveLetter,
  rejectLetter,
} from "../controllers/letterController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Letters
 *   description: Letter creation, management, and approval workflow
 */

/**
 * @swagger
 * /letters:
 *   post:
 *     summary: Create a new letter
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'create_letter' permission. Uploads a letter file and creates a new letter record.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               subject:
 *                 type: string
 *                 description: The subject of the letter.
 *               recipient:
 *                 type: string
 *                 description: The recipient of the letter.
 *               letterFile:
 *                 type: string
 *                 format: binary
 *                 description: The letter document to upload.
 *     responses:
 *       201:
 *         description: Letter created successfully
 *       400:
 *         description: Bad request (e.g., missing fields)
 *       403:
 *         description: Forbidden - Missing 'create_letter' permission
 */
router.post(
  "/",
  authenticate,
  checkPermission("create_letter"),
  uploadSingle("letterFile"),
  createLetter
);

/**
 * @swagger
 * /letters:
 *   get:
 *     summary: Get all letters
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_letters' permission. Retrieves a paginated and filterable list of letters.
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: The page number for pagination.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: The number of items per page.
 *     responses:
 *       200:
 *         description: A list of letters
 *       403:
 *         description: Forbidden - Missing 'view_letters' permission
 */
router.get("/", authenticate, checkPermission("view_letters"), getLetters);

/**
 * @swagger
 * /letters/{id}:
 *   get:
 *     summary: Get a single letter by ID
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_letters' permission.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter.
 *     responses:
 *       200:
 *         description: The requested letter data
 *       403:
 *         description: Forbidden - Missing 'view_letters' permission
 *       404:
 *         description: Letter not found
 */
router.get(
  "/:id",
  authenticate,
  checkPermission("view_letters"),
  getLetterById
);

/**
 * @swagger
 * /letters/{id}:
 *   put:
 *     summary: Update an existing letter
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'update_letter' permission. Allows updating letter details and optionally replacing the associated file.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter to update.
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               subject:
 *                 type: string
 *               recipient:
 *                 type: string
 *               letterFile:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Letter updated successfully
 *       403:
 *         description: Forbidden - Missing 'update_letter' permission
 *       404:
 *         description: Letter not found
 */
router.put(
  "/:id",
  authenticate,
  checkPermission("update_letter"),
  uploadSingle("letterFile"),
  updateLetter
);

/**
 * @swagger
 * /letters/{id}:
 *   delete:
 *     summary: Delete a letter
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'delete_letter' permission.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter to delete.
 *     responses:
 *       200:
 *         description: Letter deleted successfully
 *       403:
 *         description: Forbidden - Missing 'delete_letter' permission
 *       404:
 *         description: Letter not found
 */
router.delete(
  "/:id",
  authenticate,
  checkPermission("delete_letter"),
  deleteLetter
);

// --- Approval Workflow Routes ---

/**
 * @swagger
 * /letters/{id}/send:
 *   post:
 *     summary: Submit a letter for approval
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'send_for_approval' permission. Changes the letter's status to 'Pending Approval'.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter.
 *     responses:
 *       200:
 *         description: Letter sent for approval successfully
 *       403:
 *         description: Forbidden - Missing 'send_for_approval' permission
 *       404:
 *         description: Letter not found
 */
router.post(
  "/:id/send",
  authenticate,
  checkPermission("send_for_approval"),
  sendLetterForApproval
);

/**
 * @swagger
 * /letters/{id}/approve:
 *   post:
 *     summary: Approve a letter
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'approve_letter' permission. Changes the letter's status to 'Approved'.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter.
 *     responses:
 *       200:
 *         description: Letter approved successfully
 *       403:
 *         description: Forbidden - Missing 'approve_letter' permission
 *       404:
 *         description: Letter not found
 */
router.post(
  "/:id/approve",
  authenticate,
  checkPermission("approve_letter"),
  approveLetter
);

/**
 * @swagger
 * /letters/{id}/reject:
 *   post:
 *     summary: Reject a letter
 *     tags: [Letters]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'reject_letter' permission. Changes the letter's status to 'Rejected'.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique ID of the letter.
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rejectionReason:
 *                 type: string
 *                 description: A comment explaining why the letter was rejected.
 *     responses:
 *       200:
 *         description: Letter rejected successfully
 *       403:
 *         description: Forbidden - Missing 'reject_letter' permission
 *       404:
 *         description: Letter not found
 */
router.post(
  "/:id/reject",
  authenticate,
  checkPermission("reject_letter"),
  rejectLetter
);

export default router;
