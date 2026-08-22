import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { updateUserSchema } from "../schemas/user.schema";
import * as usersController from "../controllers/users.controller";

const router = Router();

router.get("/me", authenticate, usersController.getMe);
router.patch(
  "/me",
  authenticate,
  validate(updateUserSchema),
  usersController.updateMe
);
router.delete("/me", authenticate, usersController.deleteMe);

export default router;
