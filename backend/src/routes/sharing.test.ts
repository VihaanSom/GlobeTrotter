import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { SharePermission } from "@prisma/client";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    user: {
      findUnique: jest.fn(),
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
    tripShare: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

describe("Trip Sharing Endpoints (Task B3)", () => {
  const ownerUser = {
    id: "11111111-1111-1111-1111-111111111111",
    email: "owner@example.com",
    firstName: "John",
    lastName: "Owner",
    role: "USER" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const recipientUser = {
    id: "22222222-2222-2222-2222-222222222222",
    email: "friend@example.com",
    firstName: "Jane",
    lastName: "Friend",
    role: "USER" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const thirdUser = {
    id: "33333333-3333-3333-3333-333333333333",
    email: "stranger@example.com",
    firstName: "Bob",
    lastName: "Stranger",
    role: "USER" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const mockTrip = {
    id: "44444444-4444-4444-4444-444444444444",
    userId: ownerUser.id,
    user: ownerUser,
    title: "Rajasthan Road Trip",
    description: "Desert forts and palaces",
    coverImageUrl: null,
    startDate: new Date("2026-10-01T00:00:00.000Z"),
    endDate: new Date("2026-10-10T00:00:00.000Z"),
    totalBudget: 50000,
    currency: "INR",
    visibility: "PRIVATE" as const,
    shareSlug: "xK9f2m",
    status: "DRAFT" as const,
    shares: [] as any[],
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const mockShare = {
    id: "55555555-5555-5555-5555-555555555555",
    tripId: mockTrip.id,
    sharedWithUserId: recipientUser.id,
    permission: SharePermission.VIEW,
    sharedWithUser: {
      id: recipientUser.id,
      firstName: recipientUser.firstName,
      lastName: recipientUser.lastName,
      email: recipientUser.email,
    },
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const ownerToken = signAccessToken({
    id: ownerUser.id,
    email: ownerUser.email,
    role: ownerUser.role,
  });

  const recipientToken = signAccessToken({
    id: recipientUser.id,
    email: recipientUser.email,
    role: recipientUser.role,
  });

  const strangerToken = signAccessToken({
    id: thirdUser.id,
    email: thirdUser.email,
    role: thirdUser.role,
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/trips/:tripId/shares", () => {
    it("should return 401 when no token provided", async () => {
      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .send({ email: recipientUser.email, permission: "VIEW" });

      expect(res.status).toBe(401);
    });

    it("should return 403 when non-owner tries to share the trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${strangerToken}`)
        .send({ email: recipientUser.email, permission: "VIEW" });

      expect(res.status).toBe(403);
      expect(res.body.message).toMatch(/Forbidden/i);
    });

    it("should return 400 when trying to share with oneself", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue({
        ...mockTrip,
        user: ownerUser,
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(ownerUser);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ email: ownerUser.email, permission: "VIEW" });

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Cannot share trip with yourself");
    });

    it("should return 404 when target user email is not found", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue({
        ...mockTrip,
        user: ownerUser,
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ email: "nonexistent@example.com", permission: "VIEW" });

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("User with this email not found");
    });

    it("should return 409 when trip is already shared with the user", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue({
        ...mockTrip,
        user: ownerUser,
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(recipientUser);
      (prisma.tripShare.findUnique as jest.Mock).mockResolvedValue(mockShare);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ email: recipientUser.email, permission: "VIEW" });

      expect(res.status).toBe(409);
      expect(res.body.message).toBe("Trip already shared with this user");
    });

    it("should successfully share trip and return 201 Created", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue({
        ...mockTrip,
        user: ownerUser,
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(recipientUser);
      (prisma.tripShare.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.tripShare.create as jest.Mock).mockResolvedValue(mockShare);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ email: recipientUser.email, permission: "VIEW" });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        id: mockShare.id,
        tripId: mockShare.tripId,
        sharedWithUserId: mockShare.sharedWithUserId,
        sharedWithUser: {
          id: recipientUser.id,
          firstName: recipientUser.firstName,
          lastName: recipientUser.lastName,
          email: recipientUser.email,
        },
        permission: "VIEW",
        createdAt: mockShare.createdAt.toISOString(),
      });
      expect(prisma.tripShare.create).toHaveBeenCalledWith({
        data: {
          tripId: mockTrip.id,
          sharedWithUserId: recipientUser.id,
          permission: SharePermission.VIEW,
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
    });
  });

  describe("GET /api/trips/:tripId/shares", () => {
    it("should return 401 when no token provided", async () => {
      const res = await request(app).get(`/api/trips/${mockTrip.id}/shares`);
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-owner requests share list", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 with list of shares for the trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.tripShare.findMany as jest.Mock).mockResolvedValue([mockShare]);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/shares`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].sharedWithUser.email).toBe(recipientUser.email);
    });
  });

  describe("DELETE /api/trips/:tripId/shares/:id", () => {
    it("should return 401 when no token provided", async () => {
      const res = await request(app).delete(
        `/api/trips/${mockTrip.id}/shares/${mockShare.id}`
      );
      expect(res.status).toBe(401);
    });

    it("should return 403 when non-owner tries to revoke share", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/shares/${mockShare.id}`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 404 when share record is not found", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.tripShare.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/shares/${mockShare.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Share record not found");
    });

    it("should return 204 when share is successfully revoked", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.tripShare.findFirst as jest.Mock).mockResolvedValue(mockShare);
      (prisma.tripShare.delete as jest.Mock).mockResolvedValue(mockShare);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/shares/${mockShare.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(204);
      expect(prisma.tripShare.delete).toHaveBeenCalledWith({
        where: { id: mockShare.id },
      });
    });
  });

  describe("GET /api/trips/shared-with-me", () => {
    it("should return 401 when no token provided", async () => {
      const res = await request(app).get("/api/trips/shared-with-me");
      expect(res.status).toBe(401);
    });

    it("should return 200 with list of shared trips", async () => {
      const sharedTripData = {
        id: mockShare.id,
        permission: mockShare.permission,
        trip: {
          id: mockTrip.id,
          title: mockTrip.title,
          startDate: mockTrip.startDate,
          endDate: mockTrip.endDate,
          status: mockTrip.status,
          _count: { stops: 3 },
          user: {
            id: ownerUser.id,
            firstName: ownerUser.firstName,
            lastName: ownerUser.lastName,
          },
        },
      };

      (prisma.tripShare.count as jest.Mock).mockResolvedValue(1);
      (prisma.tripShare.findMany as jest.Mock).mockResolvedValue([
        sharedTripData,
      ]);

      const res = await request(app)
        .get("/api/trips/shared-with-me")
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([
        {
          id: mockShare.id,
          permission: "VIEW",
          trip: {
            id: mockTrip.id,
            title: mockTrip.title,
            startDate: mockTrip.startDate.toISOString(),
            endDate: mockTrip.endDate.toISOString(),
            status: mockTrip.status,
            stopCount: 3,
            owner: {
              id: ownerUser.id,
              firstName: ownerUser.firstName,
              lastName: ownerUser.lastName,
            },
          },
        },
      ]);
      expect(res.body.meta).toEqual({
        page: 1,
        limit: 10,
        total: 1,
      });
    });
  });
});
