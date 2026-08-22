import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";

export type RoleType = Role | "USER" | "ADMIN";

export function requireRole(...allowedRoles: RoleType[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized: Authentication required",
      });
      return;
    }

    const userRole = req.user.role as RoleType;

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: "Forbidden: Insufficient permissions",
      });
      return;
    }

    next();
  };
}
