import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { generateShareSlug } from "../lib/slug";
import { AppError } from "../middleware/error-handler.middleware";
import {
  CreateTripInput,
  UpdateTripInput,
  ListTripsQuery,
} from "../schemas/trip.schema";

export class TripsService {
  async createTrip(userId: string, input: CreateTripInput) {
    let shareSlug = generateShareSlug();
    let attempts = 0;
    while (attempts < 5) {
      const existingSlug = await prisma.trip.findUnique({
        where: { shareSlug },
      });
      if (!existingSlug) break;
      shareSlug = generateShareSlug();
      attempts++;
    }

    const trip = await prisma.trip.create({
      data: {
        userId,
        title: input.title.trim(),
        description: input.description ?? null,
        startDate: new Date(input.startDate),
        endDate: new Date(input.endDate),
        totalBudget: input.totalBudget ?? null,
        currency: input.currency ?? "INR",
        coverImageUrl: input.coverImageUrl ?? null,
        visibility: "PRIVATE",
        shareSlug,
        status: "DRAFT",
      },
    });

    return trip;
  }

  async listTrips(userId: string, query: ListTripsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.TripWhereInput = {
      userId,
    };

    if (query.status) {
      where.status = query.status;
    }

    if (query.search && query.search.trim() !== "") {
      where.title = {
        contains: query.search.trim(),
        mode: "insensitive",
      };
    }

    const sortBy = query.sortBy ?? "createdAt";
    const sortOrder = query.sortOrder ?? "desc";

    const [total, trips] = await Promise.all([
      prisma.trip.count({ where }),
      prisma.trip.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          _count: {
            select: {
              stops: true,
            },
          },
        },
      }),
    ]);

    const transformedTrips = trips.map((trip) => {
      const { _count, ...rest } = trip as typeof trip & {
        _count?: { stops: number };
      };
      return {
        ...rest,
        stopCount: _count?.stops ?? 0,
      };
    });

    return {
      trips: transformedTrips,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async getTripById(tripId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        stops: {
          orderBy: {
            sortOrder: "asc",
          },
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
        },
        expenses: {
          orderBy: {
            date: "asc",
          },
        },
      },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    return trip;
  }

  async updateTrip(tripId: string, input: UpdateTripInput) {
    const existing = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!existing) {
      throw new AppError("Trip not found", 404);
    }

    // Validate dates against existing dates if only one date is changed
    if (input.startDate && !input.endDate) {
      const newStart = new Date(input.startDate);
      if (newStart.getTime() > existing.endDate.getTime()) {
        throw new AppError(
          "Start date cannot be after the current end date",
          400
        );
      }
    }

    if (input.endDate && !input.startDate) {
      const newEnd = new Date(input.endDate);
      if (newEnd.getTime() < existing.startDate.getTime()) {
        throw new AppError(
          "End date cannot be before the current start date",
          400
        );
      }
    }

    const updatedTrip = await prisma.trip.update({
      where: { id: tripId },
      data: {
        ...(input.title !== undefined && { title: input.title.trim() }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.startDate !== undefined && {
          startDate: new Date(input.startDate),
        }),
        ...(input.endDate !== undefined && {
          endDate: new Date(input.endDate),
        }),
        ...(input.totalBudget !== undefined && {
          totalBudget: input.totalBudget,
        }),
        ...(input.currency !== undefined && { currency: input.currency }),
        ...(input.coverImageUrl !== undefined && {
          coverImageUrl: input.coverImageUrl,
        }),
      },
    });

    return updatedTrip;
  }

  async deleteTrip(tripId: string): Promise<void> {
    const existing = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!existing) {
      throw new AppError("Trip not found", 404);
    }

    await prisma.trip.delete({
      where: { id: tripId },
    });
  }

  async updateVisibility(tripId: string, visibility: "PRIVATE" | "PUBLIC") {
    const existing = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!existing) {
      throw new AppError("Trip not found", 404);
    }

    const updatedTrip = await prisma.trip.update({
      where: { id: tripId },
      data: { visibility },
    });

    return updatedTrip;
  }

  async updateStatus(
    tripId: string,
    targetStatus: "DRAFT" | "PLANNED" | "ACTIVE" | "COMPLETED"
  ) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        _count: {
          select: { stops: true },
        },
      },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    if (targetStatus === trip.status) {
      return {
        id: trip.id,
        status: trip.status,
        updatedAt: trip.updatedAt,
      };
    }

    const ALLOWED_TRANSITIONS: Record<
      "DRAFT" | "PLANNED" | "ACTIVE" | "COMPLETED",
      ("DRAFT" | "PLANNED" | "ACTIVE" | "COMPLETED")[]
    > = {
      DRAFT: ["PLANNED"],
      PLANNED: ["ACTIVE", "DRAFT"],
      ACTIVE: ["COMPLETED", "DRAFT"],
      COMPLETED: ["PLANNED", "DRAFT"],
    };

    const allowed = ALLOWED_TRANSITIONS[trip.status] || [];

    if (!allowed.includes(targetStatus)) {
      throw new AppError(
        `Invalid status transition from ${trip.status} to ${targetStatus}`,
        400,
        undefined,
        allowed
      );
    }

    // DRAFT -> PLANNED requires at least 1 stop
    if (trip.status === "DRAFT" && targetStatus === "PLANNED") {
      const stopCount = trip._count?.stops ?? 0;
      if (stopCount < 1) {
        throw new AppError(
          "Cannot transition from DRAFT to PLANNED without at least one stop",
          400,
          undefined,
          allowed
        );
      }
    }

    // PLANNED -> ACTIVE requires startDate <= today
    if (trip.status === "PLANNED" && targetStatus === "ACTIVE") {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (new Date(trip.startDate).getTime() > today.getTime()) {
        throw new AppError(
          "Cannot activate trip before its start date",
          400,
          undefined,
          allowed
        );
      }
    }

    const updated = await prisma.trip.update({
      where: { id: tripId },
      data: { status: targetStatus },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });

    return updated;
  }
}

export const tripsService = new TripsService();


