import { Request, Response, NextFunction } from "express";
import { stopsService } from "../services/stops.service";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const stop = await stopsService.createStop(tripId, req.body);
    res.status(201).json({
      success: true,
      data: stop,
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
    const stops = await stopsService.listStops(tripId);
    res.status(200).json({
      success: true,
      data: stops,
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
    const stopId = req.params.id as string;
    const updated = await stopsService.updateStop(tripId, stopId, req.body);
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteStop(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const stopId = req.params.id as string;
    await stopsService.deleteStop(tripId, stopId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function reorder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const reordered = await stopsService.reorderStops(tripId, req.body);
    res.status(200).json({
      success: true,
      data: reordered,
    });
  } catch (error) {
    next(error);
  }
}
