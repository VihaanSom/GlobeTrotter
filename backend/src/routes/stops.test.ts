import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { placesService } from "../services/places.service";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    $transaction: jest.fn((callback) => callback(prisma)),
    trip: {
      findUnique: jest.fn(),
    },
    stop: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    place: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
  },
}));

// Mock placesService
jest.mock("../services/places.service", () => ({
  placesService: {
    getOrFetchPlaceByGoogleId: jest.fn(),
  },
}));

describe("Stops CRUD & Reorder Endpoints (Task A4)", () => {
  const mockOwnerId = "123e4567-e89b-12d3-a456-426614174000";
  const mockViewerId = "223e4567-e89b-12d3-a456-426614174001";
  const mockEditorId = "323e4567-e89b-12d3-a456-426614174002";
  const mockStrangerId = "423e4567-e89b-12d3-a456-426614174003";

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

  const mockTrip = {
    id: "trip-uuid-001",
    userId: mockOwnerId,
    title: "Rajasthan Road Trip",
    startDate: new Date("2026-10-01T00:00:00.000Z"),
    endDate: new Date("2026-10-15T00:00:00.000Z"),
    visibility: "PRIVATE" as const,
    shares: [
      {
        id: "share-001",
        tripId: "trip-uuid-001",
        sharedWithUserId: mockViewerId,
        permission: "VIEW" as const,
      },
      {
        id: "share-002",
        tripId: "trip-uuid-001",
        sharedWithUserId: mockEditorId,
        permission: "EDIT" as const,
      },
    ],
  };

  const mockPlace = {
    id: "place-uuid-001",
    googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
    name: "Jaipur",
    country: "India",
    latitude: 26.9124,
    longitude: 75.7873,
    photoRef: "photo1",
    rating: 4.3,
  };

  const mockStop1 = {
    id: "stop-uuid-001",
    tripId: mockTrip.id,
    placeId: mockPlace.id,
    arrivalDate: new Date("2026-10-01T00:00:00.000Z"),
    departureDate: new Date("2026-10-05T00:00:00.000Z"),
    sortOrder: 0,
    notes: "Pink City!",
    place: mockPlace,
    trip: mockTrip,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockStop2 = {
    id: "stop-uuid-002",
    tripId: mockTrip.id,
    placeId: "place-uuid-002",
    arrivalDate: new Date("2026-10-06T00:00:00.000Z"),
    departureDate: new Date("2026-10-10T00:00:00.000Z"),
    sortOrder: 1,
    notes: "City of Lakes",
    place: {
      id: "place-uuid-002",
      googlePlaceId: "ChIJUdaipur_test",
      name: "Udaipur",
      country: "India",
      latitude: 24.5854,
      longitude: 73.7125,
      photoRef: "photo2",
      rating: 4.7,
    },
    trip: mockTrip,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/trips/:tripId/stops", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .send({
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          arrivalDate: "2026-10-01",
          departureDate: "2026-10-05",
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when user has only VIEW permission", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          arrivalDate: "2026-10-01",
          departureDate: "2026-10-05",
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Edit permission required");
    });

    it("should return 400 when departureDate is before arrivalDate", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          arrivalDate: "2026-10-05",
          departureDate: "2026-10-01",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.stringContaining("Departure date must be on or after arrival date"),
        ])
      );
    });

    it("should return 400 when stop dates fall outside trip date range", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          arrivalDate: "2026-09-25", // Before trip start (2026-10-01)
          departureDate: "2026-10-04",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Stop dates must be within trip date range");
    });

    it("should return 400 when stop dates overlap with an existing stop in trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop1]); // Oct 1 - Oct 5

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          googlePlaceId: "ChIJ_other_place",
          arrivalDate: "2026-10-03", // Overlaps Oct 1-5
          departureDate: "2026-10-07",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Stop dates overlap with an existing stop");
    });

    it("should return 201 and create stop with resolved place and sequential sortOrder", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop1]); // Max sortOrder = 0
      (placesService.getOrFetchPlaceByGoogleId as jest.Mock).mockResolvedValue(mockStop2.place);
      (prisma.stop.create as jest.Mock).mockResolvedValue(mockStop2);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          googlePlaceId: "ChIJUdaipur_test",
          arrivalDate: "2026-10-06",
          departureDate: "2026-10-10",
          notes: "City of Lakes",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockStop2.id);
      expect(res.body.data.sortOrder).toBe(1);
      expect(prisma.stop.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          tripId: mockTrip.id,
          placeId: mockStop2.place.id,
          sortOrder: 1,
          notes: "City of Lakes",
        }),
        include: {
          place: true,
        },
      });
    });

    it("should allow collaborator with EDIT permission to create stop", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([]);
      (placesService.getOrFetchPlaceByGoogleId as jest.Mock).mockResolvedValue(mockPlace);
      (prisma.stop.create as jest.Mock).mockResolvedValue(mockStop1);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          arrivalDate: "2026-10-01",
          departureDate: "2026-10-05",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe("GET /api/trips/:tripId/stops", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get(`/api/trips/${mockTrip.id}/stops`);
      expect(res.status).toBe(401);
    });

    it("should return 403 for unauthorized stranger", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 with stops list ordered by sortOrder for viewer", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop1, mockStop2]);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/stops`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe(mockStop1.id);
      expect(res.body.data[1].id).toBe(mockStop2.id);
    });
  });

  describe("PATCH /api/trips/:tripId/stops/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/${mockStop1.id}`)
        .send({ notes: "Updated notes" });
      expect(res.status).toBe(401);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/${mockStop1.id}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ notes: "Attempted edit" });

      expect(res.status).toBe(403);
    });

    it("should return 404 when stop does not exist in trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/non-existent-stop`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ notes: "Updated notes" });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Stop not found");
    });

    it("should return 400 when updated dates overlap with another stop", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop1); // Stop 1 (Oct 1 - Oct 5)
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop2]); // Stop 2 (Oct 6 - Oct 10)

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/${mockStop1.id}`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          departureDate: "2026-10-08", // Now extends into Stop 2's Oct 6-10 range
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Stop dates overlap with an existing stop");
    });

    it("should return 200 and update stop notes and dates", async () => {
      const updatedStop = {
        ...mockStop1,
        notes: "Updated Pink City notes",
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop1);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop2]);
      (prisma.stop.update as jest.Mock).mockResolvedValue(updatedStop);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/${mockStop1.id}`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          notes: "Updated Pink City notes",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.notes).toBe("Updated Pink City notes");
    });
  });

  describe("DELETE /api/trips/:tripId/stops/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).delete(
        `/api/trips/${mockTrip.id}/stops/${mockStop1.id}`
      );
      expect(res.status).toBe(401);
    });

    it("should return 404 when stop does not exist", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/stops/invalid-stop-id`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(404);
    });

    it("should return 204 and delete stop, recalculating sortOrder", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop1);
      (prisma.stop.delete as jest.Mock).mockResolvedValue(mockStop1);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([
        { ...mockStop2, sortOrder: 1 },
      ]);
      (prisma.stop.update as jest.Mock).mockResolvedValue({
        ...mockStop2,
        sortOrder: 0,
      });

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/stops/${mockStop1.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(204);
      expect(prisma.stop.delete).toHaveBeenCalledWith({
        where: { id: mockStop1.id },
      });
    });
  });

  describe("PATCH /api/trips/:tripId/stops/reorder", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/reorder`)
        .send({
          orderedIds: [mockStop2.id, mockStop1.id],
        });

      expect(res.status).toBe(401);
    });

    it("should return 404 if any orderedId does not belong to trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop1, mockStop2]);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/reorder`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          orderedIds: [mockStop1.id, "alien-stop-id"],
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("alien-stop-id");
    });

    it("should return 200 with reordered stops and updated sortOrders", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findMany as jest.Mock).mockResolvedValue([mockStop1, mockStop2]);
      (prisma.stop.update as jest.Mock)
        .mockResolvedValueOnce({ id: mockStop2.id, sortOrder: 0 })
        .mockResolvedValueOnce({ id: mockStop1.id, sortOrder: 1 });

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/stops/reorder`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          orderedIds: [mockStop2.id, mockStop1.id],
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([
        { id: mockStop2.id, sortOrder: 0 },
        { id: mockStop1.id, sortOrder: 1 },
      ]);
    });
  });
});
