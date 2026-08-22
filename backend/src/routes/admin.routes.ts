import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/roles.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  listUsersQuerySchema,
  updateUserRoleSchema,
} from "../schemas/admin.schema";
import * as adminController from "../controllers/admin.controller";

const router = Router();

// Apply auth and admin role check to all admin routes
router.use(authenticate);
router.use(requireRole("ADMIN"));

// GET /api/admin/analytics
router.get("/analytics", adminController.getAnalytics);

// GET /api/admin/users
router.get("/users", validate(listUsersQuerySchema), adminController.listUsers);

// PATCH /api/admin/users/:id/role
router.patch(
  "/users/:id/role",
  validate(updateUserRoleSchema),
  adminController.updateUserRole
);

// DELETE /api/admin/users/:id
router.delete("/users/:id", adminController.deleteUser);

export default router;
