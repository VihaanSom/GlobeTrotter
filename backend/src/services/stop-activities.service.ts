import { prisma } from "../lib/prisma";
import { placesService } from "./places.service";
import { AppError } from "../middleware/error-handler.middleware";
import {
  CreateStopActivityInput,
  UpdateStopActivityInput,
} from "../schemas/stop-activity.schema";

export class StopActivitiesService {
  async createActivity(
    tripId: string,
    stopId: string,
    input: CreateStopActivityInput
  ) {
    const stop = await prisma.stop.findFirst({
      where: { id: stopId, tripId },
    });

    if (!stop) {
      throw new AppError("Stop not found", 404);
    }

    const scheduledDateObj = new Date(input.scheduledDate);
    const scheduledTime = scheduledDateObj.getTime();
    const stopArrival = stop.arrivalDate.getTime();
    const stopDeparture = stop.departureDate.getTime();

    // Invariant: scheduledDate must be within stop date range
    if (scheduledTime < stopArrival || scheduledTime > stopDeparture) {
      throw new AppError("Scheduled date must be within stop date range", 400);
    }

    // Time-slot overlap validation within same stop + day
    if (input.startTime && input.endTime) {
      const existingActivities = await prisma.stopActivity.findMany({
        where: {
          stopId,
          scheduledDate: scheduledDateObj,
        },
      });

      for (const act of existingActivities) {
        if (act.startTime && act.endTime) {
          if (input.startTime < act.endTime && input.endTime > act.startTime) {
            throw new AppError(
              "Time slot overlaps with an existing activity on this day",
              400
            );
          }
        }
      }
    }

    // Resolve Google place if provided
    let placeId: string | null = null;
    if (input.googlePlaceId && input.googlePlaceId.trim() !== "") {
      const place = await placesService.getOrFetchPlaceByGoogleId(
        input.googlePlaceId
      );
      placeId = place.id;
    }

    const activity = await prisma.stopActivity.create({
      data: {
        stopId,
        placeId,
        name: input.name.trim(),
        category: input.category ?? "CUSTOM",
        description: input.description ?? null,
        scheduledDate: scheduledDateObj,
        startTime: input.startTime ?? null,
        endTime: input.endTime ?? null,
        estimatedCost: input.estimatedCost ?? 0,
        notes: input.notes ?? null,
      },
      include: {
        place: true,
      },
    });

    return activity;
  }

  async listActivities(tripId: string, stopId: string) {
    const stop = await prisma.stop.findFirst({
      where: { id: stopId, tripId },
    });

    if (!stop) {
      throw new AppError("Stop not found", 404);
    }

    const activities = await prisma.stopActivity.findMany({
      where: { stopId },
      orderBy: [
        { scheduledDate: "asc" },
        { startTime: "asc" },
      ],
      include: {
        place: true,
      },
    });

    return activities;
  }

  async updateActivity(
    tripId: string,
    stopId: string,
    activityId: string,
    input: UpdateStopActivityInput
  ) {
    const existingActivity = await prisma.stopActivity.findFirst({
      where: { id: activityId, stopId },
      include: { stop: true },
    });

    if (!existingActivity || existingActivity.stop.tripId !== tripId) {
      throw new AppError("Activity not found", 404);
    }

    const targetScheduledDate = input.scheduledDate
      ? new Date(input.scheduledDate)
      : existingActivity.scheduledDate;
    const scheduledTime = targetScheduledDate.getTime();
    const stopArrival = existingActivity.stop.arrivalDate.getTime();
    const stopDeparture = existingActivity.stop.departureDate.getTime();

    if (scheduledTime < stopArrival || scheduledTime > stopDeparture) {
      throw new AppError("Scheduled date must be within stop date range", 400);
    }

    const targetStartTime =
      input.startTime !== undefined
        ? input.startTime
        : existingActivity.startTime;
    const targetEndTime =
      input.endTime !== undefined ? input.endTime : existingActivity.endTime;

    if (targetStartTime && targetEndTime && targetEndTime <= targetStartTime) {
      throw new AppError("End time must be after start time", 400);
    }

    // Time-slot overlap check on same stop + day
    if (targetStartTime && targetEndTime) {
      const otherActivities = await prisma.stopActivity.findMany({
        where: {
          stopId,
          scheduledDate: targetScheduledDate,
          id: { not: activityId },
        },
      });

      for (const act of otherActivities) {
        if (act.startTime && act.endTime) {
          if (targetStartTime < act.endTime && targetEndTime > act.startTime) {
            throw new AppError(
              "Time slot overlaps with an existing activity on this day",
              400
            );
          }
        }
      }
    }

    // Resolve Google place if googlePlaceId is updated
    let placeId: string | null | undefined = undefined;
    if (input.googlePlaceId !== undefined) {
      if (input.googlePlaceId && input.googlePlaceId.trim() !== "") {
        const place = await placesService.getOrFetchPlaceByGoogleId(
          input.googlePlaceId
        );
        placeId = place.id;
      } else {
        placeId = null;
      }
    }

    const updated = await prisma.stopActivity.update({
      where: { id: activityId },
      data: {
        ...(input.name !== undefined && { name: input.name.trim() }),
        ...(input.category !== undefined && { category: input.category }),
        ...(placeId !== undefined && { placeId }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.scheduledDate !== undefined && {
          scheduledDate: targetScheduledDate,
        }),
        ...(input.startTime !== undefined && { startTime: input.startTime }),
        ...(input.endTime !== undefined && { endTime: input.endTime }),
        ...(input.estimatedCost !== undefined && {
          estimatedCost: input.estimatedCost,
        }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
      include: {
        place: true,
      },
    });

    return updated;
  }

  async deleteActivity(
    tripId: string,
    stopId: string,
    activityId: string
  ): Promise<void> {
    const existing = await prisma.stopActivity.findFirst({
      where: { id: activityId, stopId },
      include: { stop: true },
    });

    if (!existing || existing.stop.tripId !== tripId) {
      throw new AppError("Activity not found", 404);
    }

    await prisma.stopActivity.delete({
      where: { id: activityId },
    });
  }
}

export const stopActivitiesService = new StopActivitiesService();
