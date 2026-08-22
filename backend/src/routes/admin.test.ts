import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";

// Mock prisma
jest.mock("../lib/prisma", () => {
  const mockPrisma: any = {
    $queryRaw: jest.fn(),
    $transaction: jest.fn((callback: (tx: any) => any) => callback(mockPrisma)),
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    trip: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    stop: {
      groupBy: jest.fn(),
      create: jest.fn(),
    },
    stopActivity: {
      groupBy: jest.fn(),
      findFirst: jest.fn(),
      createMany: jest.fn(),
    },
    place: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };
  return { prisma: mockPrisma };
});

describe("Admin Endpoints (Task B6)", () => {
  const adminUser = {
    id: "admin-1111-1111-1111-111111111111",
    email: "admin@example.com",
    firstName: "Admin",
    lastName: "User",
    role: "ADMIN" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const regularUser = {
    id: "user-2222-2222-2222-222222222222",
    email: "user@example.com",
    firstName: "Regular",
    lastName: "User",
    role: "USER" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const adminToken = signAccessToken({
    id: adminUser.id,
    email: adminUser.email,
    role: "ADMIN",
  });

  const regularToken = signAccessToken({
    id: regularUser.id,
    email: regularUser.email,
    role: "USER",
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/admin/analytics", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/admin/analytics");
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin user requests analytics", async () => {
      const res = await request(app)
        .get("/api/admin/analytics")
        .set("Authorization", `Bearer ${regularToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Forbidden");
    });

    it("should return 200 with complete analytics data for admin", async () => {
      (prisma.user.count as jest.Mock)
        .mockResolvedValueOnce(10) // totalUsers
        .mockResolvedValueOnce(4); // newUsersLast30Days

      (prisma.trip.count as jest.Mock)
        .mockResolvedValueOnce(25) // totalTrips
        .mockResolvedValueOnce(12); // tripsLast30Days

      (prisma.stop.groupBy as jest.Mock).mockResolvedValue([
        { placeId: "place-1", _count: { placeId: 8 } },
        { placeId: "place-2", _count: { placeId: 5 } },
      ]);

      (prisma.place.findMany as jest.Mock).mockResolvedValue([
        { id: "place-1", name: "Jaipur", city: "Jaipur", country: "India" },
        { id: "place-2", name: "Tokyo", city: "Tokyo", country: "Japan" },
      ]);

      (prisma.stopActivity.groupBy as jest.Mock).mockResolvedValue([
        { name: "Amber Fort Visit", _count: { name: 6 } },
      ]);

      (prisma.stopActivity.findFirst as jest.Mock).mockResolvedValue({
        name: "Amber Fort Visit",
        place: { city: "Jaipur" },
        stop: { place: { city: "Jaipur" } },
      });

      (prisma.trip.findMany as jest.Mock).mockResolvedValue([
        { userId: "user-1" },
        { userId: "user-2" },
      ]);

      (prisma.user.findMany as jest.Mock).mockResolvedValue([
        { id: "user-2" },
        { id: "user-3" },
      ]);

      const res = await request(app)
        .get("/api/admin/analytics")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        totalUsers: 10,
        totalTrips: 25,
        tripsLast30Days: 12,
        avgTripsPerUser: 2.5,
        topCities: [
          { placeId: "place-1", name: "Jaipur", country: "India", usageCount: 8 },
          { placeId: "place-2", name: "Tokyo", country: "Japan", usageCount: 5 },
        ],
        topActivities: [
          { name: "Amber Fort Visit", city: "Jaipur", usageCount: 6 },
        ],
        userEngagement: {
          activeUsersLast30Days: 3,
          newUsersLast30Days: 4,
        },
      });
    });
  });

  describe("GET /api/admin/users", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/admin/users");
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin user requests user list", async () => {
      const res = await request(app)
        .get("/api/admin/users")
        .set("Authorization", `Bearer ${regularToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 with paginated user list for admin", async () => {
      const mockUsers = [
        {
          id: adminUser.id,
          email: adminUser.email,
          firstName: adminUser.firstName,
          lastName: adminUser.lastName,
          role: adminUser.role,
          createdAt: adminUser.createdAt,
          _count: { trips: 3 },
        },
        {
          id: regularUser.id,
          email: regularUser.email,
          firstName: regularUser.firstName,
          lastName: regularUser.lastName,
          role: regularUser.role,
          createdAt: regularUser.createdAt,
          _count: { trips: 1 },
        },
      ];

      (prisma.user.count as jest.Mock).mockResolvedValue(2);
      (prisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);

      const res = await request(app)
        .get("/api/admin/users?page=1&limit=10")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).toEqual({
        id: adminUser.id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: "ADMIN",
        tripCount: 3,
        createdAt: adminUser.createdAt.toISOString(),
      });
      expect(res.body.meta).toEqual({
        page: 1,
        limit: 10,
        total: 2,
      });
    });

    it("should search users by keyword in firstName, lastName, or email", async () => {
      (prisma.user.count as jest.Mock).mockResolvedValue(1);
      (prisma.user.findMany as jest.Mock).mockResolvedValue([
        {
          id: regularUser.id,
          email: regularUser.email,
          firstName: regularUser.firstName,
          lastName: regularUser.lastName,
          role: regularUser.role,
          createdAt: regularUser.createdAt,
          _count: { trips: 1 },
        },
      ]);

      const res = await request(app)
        .get("/api/admin/users?search=Regular")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].email).toBe(regularUser.email);
    });

    it("should return 400 when invalid query parameters are provided", async () => {
      const res = await request(app)
        .get("/api/admin/users?limit=500")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("PATCH /api/admin/users/:id/role", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(`/api/admin/users/${regularUser.id}/role`)
        .send({ role: "ADMIN" });

      expect(res.status).toBe(401);
    });

    it("should return 403 when non-admin user attempts to change role", async () => {
      const res = await request(app)
        .patch(`/api/admin/users/${regularUser.id}/role`)
        .set("Authorization", `Bearer ${regularToken}`)
        .send({ role: "ADMIN" });

      expect(res.status).toBe(403);
    });

    it("should return 404 when target user is not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/admin/users/non-existent-user/role")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ role: "ADMIN" });

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("User not found");
    });

    it("should return 400 when invalid role is provided", async () => {
      const res = await request(app)
        .patch(`/api/admin/users/${regularUser.id}/role`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ role: "SUPER_ADMIN" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 and update user role to ADMIN", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(regularUser);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        id: regularUser.id,
        email: regularUser.email,
        firstName: regularUser.firstName,
        lastName: regularUser.lastName,
        role: "ADMIN",
      });

      const res = await request(app)
        .patch(`/api/admin/users/${regularUser.id}/role`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ role: "ADMIN" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        id: regularUser.id,
        email: regularUser.email,
        firstName: regularUser.firstName,
        lastName: regularUser.lastName,
        role: "ADMIN",
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: regularUser.id },
        data: { role: "ADMIN" },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      });
    });
  });
});
