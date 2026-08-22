import { Request, Response, NextFunction } from "express";
import { stopActivitiesService } from "../services/stop-activities.service";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const stopId = req.params.stopId as string;
    const activity = await stopActivitiesService.createActivity(
      tripId,
      stopId,
      req.body
    );
    res.status(201).json({
      success: true,
      data: activity,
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
    const tripId = req.params.tripId as string;
    const stopId = req.params.stopId as string;
    const activities = await stopActivitiesService.listActivities(
      tripId,
      stopId
    );
    res.status(200).json({
      success: true,
      data: activities,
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
    const tripId = req.params.tripId as string;
    const stopId = req.params.stopId as string;
    const activityId = req.params.id as string;
    const updated = await stopActivitiesService.updateActivity(
      tripId,
      stopId,
      activityId,
      req.body
    );
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteActivity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const stopId = req.params.stopId as string;
    const activityId = req.params.id as string;
    await stopActivitiesService.deleteActivity(tripId, stopId, activityId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
