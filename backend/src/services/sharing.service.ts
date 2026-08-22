import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler.middleware";
import {
  CreateShareInput,
  ListSharedTripsQuery,
} from "../schemas/sharing.schema";

export class SharingService {
  async shareTrip(tripId: string, ownerId: string, data: CreateShareInput) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: { user: true },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (!targetUser) {
      throw new AppError("User with this email not found", 404);
    }

    // Prevent sharing with oneself
    if (targetUser.id === ownerId || targetUser.id === trip.userId) {
      throw new AppError("Cannot share trip with yourself", 400);
    }

    // Check if already shared
    const existingShare = await prisma.tripShare.findUnique({
      where: {
        tripId_sharedWithUserId: {
          tripId,
          sharedWithUserId: targetUser.id,
        },
      },
    });

    if (existingShare) {
      throw new AppError("Trip already shared with this user", 409);
    }

    const share = await prisma.tripShare.create({
      data: {
        tripId,
        sharedWithUserId: targetUser.id,
        permission: data.permission,
      },
      include: {
        sharedWithUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return share;
  }

  async listShares(tripId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    const shares = await prisma.tripShare.findMany({
      where: { tripId },
      include: {
        sharedWithUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return shares;
  }

  async deleteShare(tripId: string, shareId: string): Promise<void> {
    const share = await prisma.tripShare.findFirst({
      where: {
        id: shareId,
        tripId,
      },
    });

    if (!share) {
      throw new AppError("Share record not found", 404);
    }

    await prisma.tripShare.delete({
      where: { id: share.id },
    });
  }

  async getSharedWithMe(userId: string, query: ListSharedTripsQuery) {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "desc",
      status,
      search,
    } = query;

    const skip = (page - 1) * limit;

    const whereCondition: any = {
      sharedWithUserId: userId,
    };

    if (status || search) {
      whereCondition.trip = {};
      if (status) {
        whereCondition.trip.status = status;
      }
      if (search) {
        whereCondition.trip.title = {
          contains: search,
          mode: "insensitive",
        };
      }
    }

    let orderBy: any = { createdAt: sortOrder };
    if (sortBy === "startDate" || sortBy === "title") {
      orderBy = { trip: { [sortBy]: sortOrder } };
    } else if (sortBy === "createdAt") {
      orderBy = { createdAt: sortOrder };
    }

    const [total, shares] = await Promise.all([
      prisma.tripShare.count({ where: whereCondition }),
      prisma.tripShare.findMany({
        where: whereCondition,
        skip,
        take: limit,
        orderBy,
        include: {
          trip: {
            select: {
              id: true,
              title: true,
              startDate: true,
              endDate: true,
              status: true,
              _count: {
                select: { stops: true },
              },
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const formattedData = shares.map((share: any) => ({
      id: share.id,
      permission: share.permission,
      trip: {
        id: share.trip.id,
        title: share.trip.title,
        startDate: share.trip.startDate,
        endDate: share.trip.endDate,
        status: share.trip.status,
        stopCount: share.trip._count?.stops ?? 0,
        owner: {
          id: share.trip.user.id,
          firstName: share.trip.user.firstName,
          lastName: share.trip.user.lastName,
        },
      },
    }));

    return {
      data: formattedData,
      meta: {
        page,
        limit,
        total,
      },
    };
  }
}

export const sharingService = new SharingService();
