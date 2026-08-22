import { prisma } from "../lib/prisma";
import { placesService } from "./places.service";
import { AppError } from "../middleware/error-handler.middleware";
import {
  CreateStopInput,
  UpdateStopInput,
  ReorderStopsInput,
} from "../schemas/stop.schema";

export class StopsService {
  async createStop(tripId: string, input: CreateStopInput) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    const arrivalTime = new Date(input.arrivalDate).getTime();
    const departureTime = new Date(input.departureDate).getTime();
    const tripStartTime = trip.startDate.getTime();
    const tripEndTime = trip.endDate.getTime();

    // Invariant: Stop dates within trip bounds
    if (arrivalTime < tripStartTime || departureTime > tripEndTime) {
      throw new AppError("Stop dates must be within trip date range", 400);
    }

    // Check date overlaps with existing stops in this trip
    const existingStops = await prisma.stop.findMany({
      where: { tripId },
    });

    for (const existing of existingStops) {
      const existArrival = existing.arrivalDate.getTime();
      const existDeparture = existing.departureDate.getTime();
      if (arrivalTime < existDeparture && departureTime > existArrival) {
        throw new AppError("Stop dates overlap with an existing stop", 400);
      }
    }

    // Resolve Google place
    const place = await placesService.getOrFetchPlaceByGoogleId(
      input.googlePlaceId
    );

    // Compute next sortOrder
    const maxOrder = existingStops.reduce(
      (max, s) => Math.max(max, s.sortOrder),
      -1
    );
    const sortOrder = maxOrder + 1;

    const stop = await prisma.stop.create({
      data: {
        tripId,
        placeId: place.id,
        arrivalDate: new Date(input.arrivalDate),
        departureDate: new Date(input.departureDate),
        sortOrder,
        notes: input.notes ?? null,
      },
      include: {
        place: true,
      },
    });

    return stop;
  }

  async listStops(tripId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    const stops = await prisma.stop.findMany({
      where: { tripId },
      orderBy: { sortOrder: "asc" },
      include: {
        place: true,
        stopActivities: {
          orderBy: [
            { scheduledDate: "asc" },
            { startTime: "asc" },
          ],
          include: {
            place: true,
          },
        },
      },
    });

    return stops;
  }

  async updateStop(tripId: string, stopId: string, input: UpdateStopInput) {
    const existingStop = await prisma.stop.findFirst({
      where: { id: stopId, tripId },
      include: { trip: true },
    });

    if (!existingStop) {
      throw new AppError("Stop not found", 404);
    }

    const targetArrival = input.arrivalDate
      ? new Date(input.arrivalDate)
      : existingStop.arrivalDate;
    const targetDeparture = input.departureDate
      ? new Date(input.departureDate)
      : existingStop.departureDate;

    const arrivalTime = targetArrival.getTime();
    const departureTime = targetDeparture.getTime();

    if (departureTime < arrivalTime) {
      throw new AppError(
        "Departure date must be on or after arrival date",
        400
      );
    }

    const tripStartTime = existingStop.trip.startDate.getTime();
    const tripEndTime = existingStop.trip.endDate.getTime();

    if (arrivalTime < tripStartTime || departureTime > tripEndTime) {
      throw new AppError("Stop dates must be within trip date range", 400);
    }

    // Check overlap with other stops in this trip
    const otherStops = await prisma.stop.findMany({
      where: {
        tripId,
        id: { not: stopId },
      },
    });

    for (const other of otherStops) {
      const otherArrival = other.arrivalDate.getTime();
      const otherDeparture = other.departureDate.getTime();
      if (arrivalTime < otherDeparture && departureTime > otherArrival) {
        throw new AppError("Stop dates overlap with an existing stop", 400);
      }
    }

    const updated = await prisma.stop.update({
      where: { id: stopId },
      data: {
        ...(input.arrivalDate !== undefined && { arrivalDate: targetArrival }),
        ...(input.departureDate !== undefined && {
          departureDate: targetDeparture,
        }),
        ...(input.notes !== undefined && { notes: input.notes }),
      },
      include: {
        place: true,
      },
    });

    return updated;
  }

  async deleteStop(tripId: string, stopId: string): Promise<void> {
    const existing = await prisma.stop.findFirst({
      where: { id: stopId, tripId },
    });

    if (!existing) {
      throw new AppError("Stop not found", 404);
    }

    await prisma.$transaction(async (tx) => {
      await tx.stop.delete({
        where: { id: stopId },
      });

      const remainingStops = await tx.stop.findMany({
        where: { tripId },
        orderBy: { sortOrder: "asc" },
      });

      for (let i = 0; i < remainingStops.length; i++) {
        if (remainingStops[i].sortOrder !== i) {
          await tx.stop.update({
            where: { id: remainingStops[i].id },
            data: { sortOrder: i },
          });
        }
      }
    });
  }

  async reorderStops(tripId: string, input: ReorderStopsInput) {
    const existingStops = await prisma.stop.findMany({
      where: { tripId },
    });

    const existingIds = new Set(existingStops.map((s) => s.id));

    for (const id of input.orderedIds) {
      if (!existingIds.has(id)) {
        throw new AppError(`Stop with ID ${id} not found in this trip`, 404);
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      const updates = [];
      for (let i = 0; i < input.orderedIds.length; i++) {
        const stopId = input.orderedIds[i];
        const updated = await tx.stop.update({
          where: { id: stopId },
          data: { sortOrder: i },
          select: { id: true, sortOrder: true },
        });
        updates.push(updated);
      }
      return updates;
    });

    return result;
  }
}

export const stopsService = new StopsService();
