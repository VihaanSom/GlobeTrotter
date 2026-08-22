import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { verifyAccessToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  // TEMP DEV BYPASS: If no token provided, fallback to first test user in DB
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    try {
      const user = await prisma.user.findFirst();
      if (user) {
        req.user = { id: user.id, email: user.email, role: user.role };
        next();
        return;
      }
    } catch (e) {
      // ignore
    }
    res.status(401).json({
      success: false,
      message: "Unauthorized: No token provided",
    });
    return;
  }



  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: No token provided",
    });
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.id,
      email: payload.email,
      role: (payload.role as Role) || "USER",
    };
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token",
    });
    return;
  }
};
