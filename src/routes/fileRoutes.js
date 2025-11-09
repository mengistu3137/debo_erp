import express from "express";
import { FileController } from "../controllers/fileController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Files
 *   description: File management
 */

/**
 * @swagger
 * /files/types:
 *   get:
 *     summary: Get supported file types
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of supported file types
 *       401:
 *         description: Unauthorized
 */
router.get("/types", FileController.getSupportedTypes);

/**
 * @swagger
 * /files/check:
 *   get:
 *     summary: Check if a file exists
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fileId
 *         schema:
 *           type: string
 *         required: true
 *         description: The ID of the file to check
 *     responses:
 *       200:
 *         description: File exists
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 */
router.get("/check", FileController.checkFileExists);

/**
 * @swagger
 * /files/upload:
 *   post:
 *     summary: Upload a single file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/upload", FileController.uploadSingle);

/**
 * @swagger
 * /files/upload-multiple:
 *   post:
 *     summary: Upload multiple files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Files uploaded successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/upload-multiple", FileController.uploadMultiple);

/**
 * @swagger
 * /files/update:
 *   put:
 *     summary: Update a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               fileId:
 *                 type: string
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: File updated successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 */
router.put("/update", FileController.updateFile);

/**
 * @swagger
 * /files/delete:
 *   delete:
 *     summary: Delete a single file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fileId:
 *                 type: string
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 */
router.delete("/delete", FileController.deleteFile);

/**
 * @swagger
 * /files/bulk-delete:
 *   delete:
 *     summary: Bulk delete files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fileIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Files deleted successfully
 *       401:
 *         description: Unauthorized
 */
router.delete("/bulk-delete", FileController.bulkDeleteFiles);

export default router;