import { Request, Response, NextFunction } from "express";
import { tripsService } from "../services/trips.service";
import { ListTripsQuery } from "../schemas/trip.schema";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const trip = await tripsService.createTrip(userId, req.body);
    res.status(201).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const { trips, meta } = await tripsService.listTrips(
      userId,
      req.query as unknown as ListTripsQuery
    );
    res.status(200).json({
      success: true,
      data: trips,
      meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.id as string;
    const trip = await tripsService.getTripById(tripId);
    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.id as string;
    const updated = await tripsService.updateTrip(tripId, req.body);
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTrip(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.id as string;
    await tripsService.deleteTrip(tripId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function updateVisibility(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.id as string;
    const { visibility } = req.body;
    const updated = await tripsService.updateVisibility(tripId, visibility);
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.id as string;
    const { status } = req.body;
    const updated = await tripsService.updateStatus(tripId, status);
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}


