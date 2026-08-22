import { Request, Response, NextFunction } from "express";
import { adminService } from "../services/admin.service";
import { ListUsersQuery } from "../schemas/admin.schema";

export async function getAnalytics(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const analytics = await adminService.getAnalytics();
    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.listUsers(
      req.query as unknown as ListUsersQuery
    );
    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.params.id as string;
    const { role } = req.body;
    const updated = await adminService.updateUserRole(userId, role);
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.params.id as string;
    const currentAdminId = req.user?.id;
    await adminService.deleteUser(userId, currentAdminId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
