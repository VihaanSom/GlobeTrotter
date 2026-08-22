import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler.middleware";
import { ListUsersQuery } from "../schemas/admin.schema";
import { Prisma, Role } from "@prisma/client";

export class AdminService {
  async getAnalytics() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [totalUsers, totalTrips, tripsLast30Days, newUsersLast30Days] =
      await Promise.all([
        prisma.user.count(),
        prisma.trip.count(),
        prisma.trip.count({
          where: {
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
        prisma.user.count({
          where: {
            createdAt: { gte: thirtyDaysAgo },
          },
        }),
      ]);

    const avgTripsPerUser =
      totalUsers > 0 ? Math.round((totalTrips / totalUsers) * 10) / 10 : 0;

    // Top cities (places used as stops in trips)
    const stopGroups = await prisma.stop.groupBy({
      by: ["placeId"],
      _count: {
        placeId: true,
      },
      orderBy: {
        _count: {
          placeId: "desc",
        },
      },
      take: 5,
    });

    const placeIds = stopGroups.map((g) => g.placeId);
    const places = await prisma.place.findMany({
      where: {
        id: { in: placeIds },
      },
      select: {
        id: true,
        name: true,
        city: true,
        country: true,
      },
    });

    const placeMap = new Map(places.map((p) => [p.id, p]));
    const topCities = stopGroups.map((g) => {
      const place = placeMap.get(g.placeId);
      return {
        placeId: g.placeId,
        name: place?.name ?? (place?.city || "Unknown"),
        country: place?.country ?? "",
        usageCount: g._count.placeId,
      };
    });

    // Top activities planned in trips
    const activityGroups = await prisma.stopActivity.groupBy({
      by: ["name"],
      _count: {
        name: true,
      },
      orderBy: {
        _count: {
          name: "desc",
        },
      },
      take: 5,
    });

    const topActivities = await Promise.all(
      activityGroups.map(async (g) => {
        const sampleActivity = await prisma.stopActivity.findFirst({
          where: { name: g.name },
          include: {
            place: true,
            stop: {
              include: {
                place: true,
              },
            },
          },
        });

        const city =
          sampleActivity?.place?.city ||
          sampleActivity?.stop?.place?.city ||
          sampleActivity?.stop?.place?.name ||
          "Unknown";

        return {
          name: g.name,
          city,
          usageCount: g._count.name,
        };
      })
    );

    // Active users in last 30 days
    const activeTripUsers = await prisma.trip.findMany({
      where: {
        OR: [
          { createdAt: { gte: thirtyDaysAgo } },
          { updatedAt: { gte: thirtyDaysAgo } },
        ],
      },
      select: { userId: true },
      distinct: ["userId"],
    });

    const activeUserIds = new Set(activeTripUsers.map((t) => t.userId));

    const updatedUsers = await prisma.user.findMany({
      where: { updatedAt: { gte: thirtyDaysAgo } },
      select: { id: true },
    });
    updatedUsers.forEach((u) => activeUserIds.add(u.id));

    const activeUsersLast30Days = activeUserIds.size;

    return {
      totalUsers,
      totalTrips,
      tripsLast30Days,
      avgTripsPerUser,
      topCities,
      topActivities,
      userEngagement: {
        activeUsersLast30Days,
        newUsersLast30Days,
      },
    };
  }

  async listUsers(query: ListUsersQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const search = query.search?.trim();

    const where: Prisma.UserWhereInput = {};

    if (search && search.length > 0) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              trips: true,
            },
          },
        },
      }),
    ]);

    const data = users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      role: u.role,
      tripCount: u._count.trips,
      createdAt: u.createdAt,
    }));

    return {
      data,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async updateUserRole(userId: string, role: Role) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new AppError("User not found", 404);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });

    return updated;
  }
}

export const adminService = new AdminService();
