import { Request, Response, NextFunction } from "express";
import { TripShare } from "@prisma/client";
import { prisma } from "../lib/prisma";

export type TripPermissionLevel = "VIEW" | "EDIT" | "OWNER";

export function requireTripAccess(minPermission: TripPermissionLevel = "VIEW") {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: "Unauthorized: Authentication required",
        });
        return;
      }

      const tripId = (req.params.tripId || req.params.id) as string;
      if (!tripId) {
        res.status(400).json({
          success: false,
          message: "Trip ID is required",
        });
        return;
      }

      const trip = await prisma.trip.findUnique({
        where: { id: tripId },
        include: {
          shares: true,
        },
      });

      if (!trip) {
        res.status(404).json({
          success: false,
          message: "Trip not found",
        });
        return;
      }

      // Admins have universal access
      if (req.user.role === "ADMIN") {
        req.trip = trip;
        next();
        return;
      }

      // Owner has full access
      if (trip.userId === req.user.id) {
        req.trip = trip;
        next();
        return;
      }

      // If owner-only action and user is not owner
      if (minPermission === "OWNER") {
        res.status(403).json({
          success: false,
          message: "Forbidden: Only the trip owner can perform this action",
        });
        return;
      }

      // Check shared permissions
      const share = trip.shares.find((s: TripShare) => s.sharedWithUserId === req.user!.id);
      if (!share) {
        res.status(403).json({
          success: false,
          message: "Forbidden: You do not have permission to access this trip",
        });
        return;
      }

      if (minPermission === "EDIT" && share.permission !== "EDIT") {
        res.status(403).json({
          success: false,
          message: "Forbidden: Edit permission required",
        });
        return;
      }

      req.trip = trip;
      next();
    } catch (error) {
      next(error);
    }
  };
}
