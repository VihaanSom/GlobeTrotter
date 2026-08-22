import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { authenticate } from "../middleware/auth.middleware";
import { signupSchema, loginSchema, refreshSchema, changePasswordSchema } from "../schemas/auth.schema";

const router = Router();

// Rate limiter for auth endpoints: 5 attempts per 60 seconds (relaxed in test env)
const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === "test" ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again after 60 seconds",
  },
});

router.post("/signup", authLimiter, validate(signupSchema), authController.signup);
router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post("/refresh", authLimiter, validate(refreshSchema), authController.refresh);
router.post("/change-password", authenticate, validate(changePasswordSchema), authController.changePassword);

export default router;
