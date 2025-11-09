import express from "express";
import { authenticate, checkPermission } from "../middleware/authMiddleware.js";
import {
  getUser,
  getAllUsers,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile and account management
 */

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get the current authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_self' permission. Retrieves the profile information for the user making the request.
 *     responses:
 *       200:
 *         description: The user's profile data
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'view_self' permission)
 */
router.get("/me", authenticate, checkPermission("view_self"), getUser);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get a list of all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'view_users' permission. Retrieves a paginated list of all user accounts in the system.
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
 *         description: The number of users per page.
 *     responses:
 *       200:
 *         description: A list of user objects
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'view_users' permission)
 */
router.get("/", authenticate, checkPermission("view_users"), getAllUsers);

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update a user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'update_user' permission. Updates user details such as name, email, or assigned roles.
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the user to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "john.doe@example.com"
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["Editor", "Viewer"]
 *     responses:
 *       200:
 *         description: The updated user profile
 *       400:
 *         description: Bad request (e.g., invalid email format)
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'update_user' permission)
 *       404:
 *         description: User not found
 */
router.put("/:id", authenticate, checkPermission("update_user"), updateUser);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: Requires 'delete_user' permission. Permanently deletes a user account. This is a destructive action.
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The unique ID of the user to delete.
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (missing 'delete_user' permission)
 *       44:
 *         description: User not found
 */
router.delete("/:id", authenticate, checkPermission("delete_user"), deleteUser);

export default router;
