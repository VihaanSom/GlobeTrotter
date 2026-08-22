import { Request, Response, NextFunction } from "express";
import { sharingService } from "../services/sharing.service";

export async function createShare(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ownerId = req.user!.id;
    const tripId = req.params.tripId as string;
    const share = await sharingService.shareTrip(tripId, ownerId, req.body);
    res.status(201).json({
      success: true,
      data: share,
    });
  } catch (error) {
    next(error);
  }
}

export async function listShares(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const shares = await sharingService.listShares(tripId);
    res.status(200).json({
      success: true,
      data: shares,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteShare(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const shareId = req.params.id as string;
    await sharingService.deleteShare(tripId, shareId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getSharedWithMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const result = await sharingService.getSharedWithMe(
      userId,
      req.query as any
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

export async function listPublicTrips(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await sharingService.listPublicTrips(req.query as any);
    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPublicTrip(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = req.params.slug as string;
    const trip = await sharingService.getPublicTripBySlug(slug);
    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function copyPublicTrip(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = req.params.slug as string;
    const userId = req.user!.id;
    const copiedTrip = await sharingService.copyPublicTrip(slug, userId);
    res.status(201).json({
      success: true,
      data: copiedTrip,
    });
  } catch (error) {
    next(error);
  }
}

