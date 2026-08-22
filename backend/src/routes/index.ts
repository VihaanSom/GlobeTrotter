import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import authRoutes from "./auth.routes";
import userRoutes from "./users.routes";
import tripRoutes from "./trips.routes";
import placesRoutes from "./places.routes";
import sharedRoutes from "./shared.routes";
import adminRoutes from "./admin.routes";

const router = Router();

// Health check endpoint
router.get("/health", async (_req: Request, res: Response) => {
  let dbStatus = "connected";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = "disconnected";
  }

  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

// Auth endpoints (/api/auth)
router.use("/auth", authRoutes);
// User routes
router.use("/users", userRoutes);
// Trip routes
router.use("/trips", tripRoutes);
// Places routes
router.use("/places", placesRoutes);
// Public shared routes (/api/shared)
router.use("/shared", sharedRoutes);
// Admin routes (/api/admin)
router.use("/admin", adminRoutes);

export default router;



