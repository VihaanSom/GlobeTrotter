import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    trip: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

describe("Trip CRUD Endpoints (Task A2)", () => {
  const mockOwnerId = "123e4567-e89b-12d3-a456-426614174000";
  const mockViewerId = "223e4567-e89b-12d3-a456-426614174001";
  const mockEditorId = "323e4567-e89b-12d3-a456-426614174002";
  const mockStrangerId = "423e4567-e89b-12d3-a456-426614174003";
  const mockAdminId = "523e4567-e89b-12d3-a456-426614174004";

  const ownerToken = signAccessToken({
    id: mockOwnerId,
    email: "owner@example.com",
    role: "USER",
  });

  const viewerToken = signAccessToken({
    id: mockViewerId,
    email: "viewer@example.com",
    role: "USER",
  });

  const editorToken = signAccessToken({
    id: mockEditorId,
    email: "editor@example.com",
    role: "USER",
  });

  const strangerToken = signAccessToken({
    id: mockStrangerId,
    email: "stranger@example.com",
    role: "USER",
  });

  const adminToken = signAccessToken({
    id: mockAdminId,
    email: "admin@example.com",
    role: "ADMIN",
  });

  const mockTrip = {
    id: "trip-uuid-001",
    userId: mockOwnerId,
    title: "Rajasthan Road Trip",
    description: "Desert forts and palaces",
    coverImageUrl: null,
    startDate: new Date("2026-10-01T00:00:00.000Z"),
    endDate: new Date("2026-10-10T00:00:00.000Z"),
    totalBudget: 50000,
    currency: "INR",
    visibility: "PRIVATE" as const,
    shareSlug: "xK9f2m8p",
    status: "DRAFT" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    shares: [
      {
        id: "share-001",
        tripId: "trip-uuid-001",
        sharedWithUserId: mockViewerId,
        permission: "VIEW" as const,
        createdAt: new Date(),
      },
      {
        id: "share-002",
        tripId: "trip-uuid-001",
        sharedWithUserId: mockEditorId,
        permission: "EDIT" as const,
        createdAt: new Date(),
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/trips", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app).post("/api/trips").send({
        title: "Test Trip",
        startDate: "2026-10-01",
        endDate: "2026-10-05",
      });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 400 when required fields are missing", async () => {
      const res = await request(app)
        .post("/api/trips")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          description: "Missing title and dates",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 400 when title exceeds 50 characters", async () => {
      const res = await request(app)
        .post("/api/trips")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "a".repeat(51),
          startDate: "2026-10-01",
          endDate: "2026-10-05",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 when endDate is before startDate", async () => {
      const res = await request(app)
        .post("/api/trips")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Invalid Dates Trip",
          startDate: "2026-10-10",
          endDate: "2026-10-01",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.stringContaining("End date must be on or after start date"),
        ])
      );
    });

    it("should return 400 when totalBudget is negative", async () => {
      const res = await request(app)
        .post("/api/trips")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Negative Budget Trip",
          startDate: "2026-10-01",
          endDate: "2026-10-05",
          totalBudget: -100,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 201 and create trip with valid data", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.trip.create as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post("/api/trips")
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Rajasthan Road Trip",
          description: "Desert forts and palaces",
          startDate: "2026-10-01",
          endDate: "2026-10-10",
          totalBudget: 50000,
          currency: "INR",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockTrip.id);
      expect(res.body.data.title).toBe(mockTrip.title);
      expect(res.body.data.visibility).toBe("PRIVATE");
      expect(res.body.data.status).toBe("DRAFT");
      expect(prisma.trip.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          userId: mockOwnerId,
          title: "Rajasthan Road Trip",
          totalBudget: 50000,
          currency: "INR",
          visibility: "PRIVATE",
          status: "DRAFT",
          shareSlug: expect.any(String),
        }),
      });
    });
  });

  describe("GET /api/trips", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/trips");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 with paginated trips and stopCount", async () => {
      (prisma.trip.count as jest.Mock).mockResolvedValue(1);
      (prisma.trip.findMany as jest.Mock).mockResolvedValue([
        {
          ...mockTrip,
          _count: { stops: 3 },
        },
      ]);

      const res = await request(app)
        .get("/api/trips?page=1&limit=10&status=DRAFT")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0]).toHaveProperty("stopCount", 3);
      expect(res.body.data[0]).not.toHaveProperty("_count");
      expect(res.body.meta).toEqual({
        page: 1,
        limit: 10,
        total: 1,
      });
      expect(prisma.trip.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: mockOwnerId,
            status: "DRAFT",
          }),
          skip: 0,
          take: 10,
        })
      );
    });

    it("should filter by search keyword in title", async () => {
      (prisma.trip.count as jest.Mock).mockResolvedValue(1);
      (prisma.trip.findMany as jest.Mock).mockResolvedValue([
        { ...mockTrip, _count: { stops: 0 } },
      ]);

      const res = await request(app)
        .get("/api/trips?search=Rajasthan")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(prisma.trip.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: mockOwnerId,
            title: {
              contains: "Rajasthan",
              mode: "insensitive",
            },
          }),
        })
      );
    });

    it("should return 400 for invalid query parameters", async () => {
      const res = await request(app)
        .get("/api/trips?status=INVALID_STATUS")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/trips/:id", () => {
    const detailedTrip = {
      ...mockTrip,
      stops: [
        {
          id: "stop-001",
          tripId: mockTrip.id,
          placeId: "place-001",
          arrivalDate: new Date("2026-10-01T00:00:00.000Z"),
          departureDate: new Date("2026-10-04T00:00:00.000Z"),
          sortOrder: 0,
          notes: "Pink City!",
          place: {
            id: "place-001",
            googlePlaceId: "ChIJm7MbBH",
            name: "Jaipur",
            country: "India",
            latitude: 26.9124,
            longitude: 75.7873,
            photoRef: "photo1",
            rating: 4.3,
          },
          stopActivities: [
            {
              id: "act-001",
              stopId: "stop-001",
              placeId: "place-002",
              name: "Amber Fort Visit",
              category: "SIGHTSEEING",
              description: null,
              scheduledDate: new Date("2026-10-01T00:00:00.000Z"),
              startTime: "09:00",
              endTime: "12:00",
              estimatedCost: 500,
              notes: null,
              place: {
                name: "Amber Fort",
                googlePlaceId: "ChIJLbZ",
                rating: 4.6,
                photoRef: "photo2",
              },
            },
          ],
        },
      ],
      expenses: [
        {
          id: "exp-001",
          tripId: mockTrip.id,
          stopId: null,
          category: "TRANSPORT",
          description: "Train tickets",
          amount: 2500,
          currency: "INR",
          date: new Date("2026-10-01T00:00:00.000Z"),
        },
      ],
    };

    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get(`/api/trips/${mockTrip.id}`);
      expect(res.status).toBe(401);
    });

    it("should return 404 when trip does not exist", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get("/api/trips/non-existent-id")
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Trip not found");
    });

    it("should return 403 when user is not owner and has no share", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Forbidden");
    });

    it("should return 200 with full nested trip for owner", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip) // middleware check
        .mockResolvedValueOnce(detailedTrip); // service getTripById

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockTrip.id);
      expect(res.body.data.stops).toHaveLength(1);
      expect(res.body.data.stops[0].stopActivities).toHaveLength(1);
      expect(res.body.data.expenses).toHaveLength(1);
    });

    it("should return 200 for user with shared VIEW access", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip)
        .mockResolvedValueOnce(detailedTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 200 for ADMIN user", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip)
        .mockResolvedValueOnce(detailedTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("PATCH /api/trips/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).patch(`/api/trips/${mockTrip.id}`).send({
        title: "New Title",
      });
      expect(res.status).toBe(401);
    });

    it("should return 403 when user only has VIEW permission", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          title: "Unauthorized Update",
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Edit permission required");
    });

    it("should return 200 when owner updates trip", async () => {
      const updatedMockTrip = {
        ...mockTrip,
        title: "Updated Rajasthan Trip",
        totalBudget: 60000,
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip) // middleware
        .mockResolvedValueOnce(mockTrip); // service findUnique
      (prisma.trip.update as jest.Mock).mockResolvedValue(updatedMockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          title: "Updated Rajasthan Trip",
          totalBudget: 60000,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("Updated Rajasthan Trip");
      expect(prisma.trip.update).toHaveBeenCalledWith({
        where: { id: mockTrip.id },
        data: expect.objectContaining({
          title: "Updated Rajasthan Trip",
          totalBudget: 60000,
        }),
      });
    });

    it("should return 200 when EDIT shared collaborator updates trip", async () => {
      const updatedMockTrip = {
        ...mockTrip,
        description: "Updated by editor",
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip) // middleware
        .mockResolvedValueOnce(mockTrip); // service findUnique
      (prisma.trip.update as jest.Mock).mockResolvedValue(updatedMockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          description: "Updated by editor",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it("should return 400 when start date is after existing end date", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip) // middleware
        .mockResolvedValueOnce(mockTrip); // service

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          startDate: "2026-10-20", // Existing end is 2026-10-10
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Start date cannot be after the current end date");
    });
  });

  describe("DELETE /api/trips/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).delete(`/api/trips/${mockTrip.id}`);
      expect(res.status).toBe(401);
    });

    it("should return 403 when an EDIT collaborator tries to delete the trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${editorToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Only the trip owner can perform this action");
    });

    it("should return 204 when owner deletes trip", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip) // middleware
        .mockResolvedValueOnce(mockTrip); // service
      (prisma.trip.delete as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(204);
      expect(res.text).toBe("");
      expect(prisma.trip.delete).toHaveBeenCalledWith({
        where: { id: mockTrip.id },
      });
    });

    it("should return 204 when ADMIN deletes trip", async () => {
      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(mockTrip)
        .mockResolvedValueOnce(mockTrip);
      (prisma.trip.delete as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });
  });

  describe("PATCH /api/trips/:id/status (Task B5)", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .send({ status: "PLANNED" });

      expect(res.status).toBe(401);
    });

    it("should return 403 when non-owner attempts to change status", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ status: "PLANNED" });

      expect(res.status).toBe(403);
    });

    it("should return 400 when invalid status enum is passed", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "INVALID_STATUS" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 with allowedTransitions on invalid transition (DRAFT -> ACTIVE)", async () => {
      const draftTrip = {
        ...mockTrip,
        status: "DRAFT" as const,
        _count: { stops: 2 },
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(draftTrip) // middleware
        .mockResolvedValueOnce(draftTrip); // service

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "ACTIVE" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Invalid status transition from DRAFT to ACTIVE");
      expect(res.body.allowedTransitions).toEqual(["PLANNED"]);
    });

    it("should return 400 when transitioning DRAFT -> PLANNED with 0 stops", async () => {
      const draftTripNoStops = {
        ...mockTrip,
        status: "DRAFT" as const,
        _count: { stops: 0 },
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(draftTripNoStops) // middleware
        .mockResolvedValueOnce(draftTripNoStops); // service

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "PLANNED" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Cannot transition from DRAFT to PLANNED without at least one stop");
      expect(res.body.allowedTransitions).toEqual(["PLANNED"]);
    });

    it("should return 200 when transitioning DRAFT -> PLANNED with >= 1 stop", async () => {
      const draftTripWithStops = {
        ...mockTrip,
        status: "DRAFT" as const,
        _count: { stops: 2 },
      };

      const plannedTrip = {
        id: mockTrip.id,
        status: "PLANNED" as const,
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(draftTripWithStops) // middleware
        .mockResolvedValueOnce(draftTripWithStops); // service
      (prisma.trip.update as jest.Mock).mockResolvedValue(plannedTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "PLANNED" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("PLANNED");
      expect(prisma.trip.update).toHaveBeenCalledWith({
        where: { id: mockTrip.id },
        data: { status: "PLANNED" },
        select: { id: true, status: true, updatedAt: true },
      });
    });

    it("should return 400 when transitioning PLANNED -> ACTIVE before start date", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);

      const plannedFutureTrip = {
        ...mockTrip,
        status: "PLANNED" as const,
        startDate: futureDate,
        _count: { stops: 2 },
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(plannedFutureTrip)
        .mockResolvedValueOnce(plannedFutureTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "ACTIVE" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Cannot activate trip before its start date");
      expect(res.body.allowedTransitions).toEqual(["ACTIVE", "DRAFT"]);
    });

    it("should return 200 when transitioning PLANNED -> ACTIVE when start date <= today", async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      const plannedPastTrip = {
        ...mockTrip,
        status: "PLANNED" as const,
        startDate: pastDate,
        _count: { stops: 2 },
      };

      const activeTrip = {
        id: mockTrip.id,
        status: "ACTIVE" as const,
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(plannedPastTrip)
        .mockResolvedValueOnce(plannedPastTrip);
      (prisma.trip.update as jest.Mock).mockResolvedValue(activeTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "ACTIVE" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("ACTIVE");
    });

    it("should return 200 when transitioning ACTIVE -> COMPLETED", async () => {
      const activeTrip = {
        ...mockTrip,
        status: "ACTIVE" as const,
        _count: { stops: 2 },
      };

      const completedTrip = {
        id: mockTrip.id,
        status: "COMPLETED" as const,
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(activeTrip)
        .mockResolvedValueOnce(activeTrip);
      (prisma.trip.update as jest.Mock).mockResolvedValue(completedTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "COMPLETED" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("COMPLETED");
    });

    it("should return 200 when transitioning COMPLETED -> PLANNED", async () => {
      const completedTrip = {
        ...mockTrip,
        status: "COMPLETED" as const,
        _count: { stops: 2 },
      };

      const plannedTrip = {
        id: mockTrip.id,
        status: "PLANNED" as const,
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(completedTrip)
        .mockResolvedValueOnce(completedTrip);
      (prisma.trip.update as jest.Mock).mockResolvedValue(plannedTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "PLANNED" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("PLANNED");
    });

    it("should return 200 when transitioning any status -> DRAFT", async () => {
      const plannedTrip = {
        ...mockTrip,
        status: "PLANNED" as const,
        _count: { stops: 2 },
      };

      const draftTrip = {
        id: mockTrip.id,
        status: "DRAFT" as const,
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.trip.findUnique as jest.Mock)
        .mockResolvedValueOnce(plannedTrip)
        .mockResolvedValueOnce(plannedTrip);
      (prisma.trip.update as jest.Mock).mockResolvedValue(draftTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/status`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ status: "DRAFT" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe("DRAFT");
    });
  });
});

