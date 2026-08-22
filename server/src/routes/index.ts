import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

// Health check endpoint
router.get("/health", async (_req: Request, res: Response) => {
  let dbStatus = "connected";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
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

export default router;
