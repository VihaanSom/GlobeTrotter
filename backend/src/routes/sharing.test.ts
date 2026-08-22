import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { SharePermission } from "@prisma/client";

// Mock prisma
jest.mock("../lib/prisma", () => {
  const mockPrisma: any = {
    $queryRaw: jest.fn(),
    $transaction: jest.fn((callback: (tx: any) => any) => callback(mockPrisma)),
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
    stop: {
      create: jest.fn(),
    },
    stopActivity: {
      createMany: jest.fn(),
    },
  };
  return { prisma: mockPrisma };
});

describe("Trip Sharing & Public Sharing Endpoints (Task B3 & B4)", () => {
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
    stops: [] as any[],
    expenses: [] as any[],
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const mockPublicTrip = {
    ...mockTrip,
    visibility: "PUBLIC" as const,
    stops: [
      {
        id: "stop1111-1111-1111-1111-111111111111",
        placeId: "place111-1111-1111-1111-111111111111",
        arrivalDate: new Date("2026-10-01T00:00:00.000Z"),
        departureDate: new Date("2026-10-04T00:00:00.000Z"),
        sortOrder: 0,
        notes: "Pink City!",
        stopActivities: [
          {
            id: "act11111-1111-1111-1111-111111111111",
            placeId: null,
            name: "Amber Fort Visit",
            category: "SIGHTSEEING" as const,
            description: "Visit ancient fort",
            scheduledDate: new Date("2026-10-01T00:00:00.000Z"),
            startTime: "09:00",
            endTime: "12:00",
            estimatedCost: 500,
            notes: null,
          },
        ],
      },
    ],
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

  describe("PATCH /api/trips/:id/visibility (Task B4)", () => {
    it("should return 401 when unauthenticated", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/visibility`)
        .send({ visibility: "PUBLIC" });

      expect(res.status).toBe(401);
    });

    it("should return 403 when non-owner attempts to update visibility", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/visibility`)
        .set("Authorization", `Bearer ${strangerToken}`)
        .send({ visibility: "PUBLIC" });

      expect(res.status).toBe(403);
    });

    it("should return 400 when invalid visibility value is provided", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/visibility`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ visibility: "INVALID_VISIBILITY" });

      expect(res.status).toBe(400);
    });

    it("should return 200 and update visibility to PUBLIC", async () => {
      const updatedTrip = {
        ...mockTrip,
        visibility: "PUBLIC" as const,
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.trip.update as jest.Mock).mockResolvedValue(updatedTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/visibility`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ visibility: "PUBLIC" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.visibility).toBe("PUBLIC");
      expect(prisma.trip.update).toHaveBeenCalledWith({
        where: { id: mockTrip.id },
        data: { visibility: "PUBLIC" },
      });
    });
  });

  describe("GET /api/shared/:slug (Task B4)", () => {
    it("should return 200 with full trip details for a PUBLIC trip without authentication", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockPublicTrip);

      const res = await request(app).get(`/api/shared/${mockPublicTrip.shareSlug}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockPublicTrip.id);
      expect(res.body.data.visibility).toBe("PUBLIC");
      expect(res.body.data.stops).toHaveLength(1);
      expect(res.body.data.stops[0].stopActivities).toHaveLength(1);
      expect(prisma.trip.findUnique).toHaveBeenCalledWith({
        where: { shareSlug: mockPublicTrip.shareSlug },
        include: expect.any(Object),
      });
    });

    it("should return 404 if the trip is PRIVATE", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip); // PRIVATE trip

      const res = await request(app).get(`/api/shared/${mockTrip.shareSlug}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Trip not found or is private");
    });

    it("should return 404 if the slug does not exist", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app).get("/api/shared/nonexistent-slug");

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Trip not found or is private");
    });
  });

  describe("POST /api/shared/:slug/copy (Task B4)", () => {
    it("should return 401 when unauthenticated", async () => {
      const res = await request(app).post(
        `/api/shared/${mockPublicTrip.shareSlug}/copy`
      );

      expect(res.status).toBe(401);
    });

    it("should return 404 when copying a PRIVATE trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip); // PRIVATE

      const res = await request(app)
        .post(`/api/shared/${mockTrip.shareSlug}/copy`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Trip not found or is private");
    });

    it("should deep clone a PUBLIC trip and return 201 Created", async () => {
      const newClonedTrip = {
        ...mockPublicTrip,
        id: "newcloned-1111-1111-1111-111111111111",
        userId: recipientUser.id,
        visibility: "PRIVATE" as const,
        shareSlug: "newSlug123",
        status: "DRAFT" as const,
        stops: [
          {
            ...mockPublicTrip.stops[0],
            id: "newstop1-1111-1111-1111-111111111111",
            tripId: "newcloned-1111-1111-1111-111111111111",
            stopActivities: [
              {
                ...mockPublicTrip.stops[0].stopActivities[0],
                id: "newact11-1111-1111-1111-111111111111",
                stopId: "newstop1-1111-1111-1111-111111111111",
              },
            ],
          },
        ],
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockPublicTrip) // source lookup
        .mockResolvedValueOnce(null) // slug collision check
        .mockResolvedValueOnce(newClonedTrip); // cloned trip return

      (prisma.trip.create as jest.Mock).mockResolvedValue(newClonedTrip);
      (prisma.stop.create as jest.Mock).mockResolvedValue(newClonedTrip.stops[0]);
      (prisma.stopActivity.createMany as jest.Mock).mockResolvedValue({ count: 1 });

      const res = await request(app)
        .post(`/api/shared/${mockPublicTrip.shareSlug}/copy`)
        .set("Authorization", `Bearer ${recipientToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(newClonedTrip.id);
      expect(res.body.data.userId).toBe(recipientUser.id);
      expect(res.body.data.visibility).toBe("PRIVATE");
      expect(res.body.data.status).toBe("DRAFT");
      expect(res.body.data.stops).toHaveLength(1);
    });
  });
});
