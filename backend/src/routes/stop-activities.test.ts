import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { placesService } from "../services/places.service";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    trip: {
      findUnique: jest.fn(),
    },
    stop: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    stopActivity: {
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

describe("Stop Activities Endpoints (Task A5)", () => {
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

  const mockStop = {
    id: "stop-uuid-001",
    tripId: mockTrip.id,
    placeId: "place-uuid-001",
    arrivalDate: new Date("2026-10-01T00:00:00.000Z"),
    departureDate: new Date("2026-10-05T00:00:00.000Z"),
    sortOrder: 0,
    notes: "Pink City!",
    trip: mockTrip,
  };

  const mockPlace = {
    id: "place-uuid-002",
    googlePlaceId: "ChIJLbZ_amber_fort",
    name: "Amber Fort",
    country: "India",
    rating: 4.6,
  };

  const mockActivity1 = {
    id: "activity-uuid-001",
    stopId: mockStop.id,
    placeId: mockPlace.id,
    name: "Amber Fort Visit",
    category: "SIGHTSEEING" as const,
    description: "Morning fort tour",
    scheduledDate: new Date("2026-10-01T00:00:00.000Z"),
    startTime: "09:00",
    endTime: "12:00",
    estimatedCost: 500,
    notes: "Book online tickets",
    place: mockPlace,
    stop: mockStop,
  };

  const mockActivity2 = {
    id: "activity-uuid-002",
    stopId: mockStop.id,
    placeId: null,
    name: "Check into hotel",
    category: "CUSTOM" as const,
    description: null,
    scheduledDate: new Date("2026-10-01T00:00:00.000Z"),
    startTime: "14:00",
    endTime: "15:00",
    estimatedCost: 0,
    notes: null,
    place: null,
    stop: mockStop,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/trips/:tripId/stops/:stopId/activities", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .send({
          name: "Amber Fort Visit",
          scheduledDate: "2026-10-01",
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          name: "Amber Fort Visit",
          scheduledDate: "2026-10-01",
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Edit permission required");
    });

    it("should return 404 when stop does not exist in trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/non-existent-stop/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Amber Fort Visit",
          scheduledDate: "2026-10-01",
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Stop not found");
    });

    it("should return 400 when required fields are missing", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          description: "Missing name and date",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 400 when endTime is before or equal to startTime", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Invalid Time Activity",
          scheduledDate: "2026-10-01",
          startTime: "14:00",
          endTime: "13:00",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.stringContaining("End time must be after start time"),
        ])
      );
    });

    it("should return 400 when scheduledDate is outside stop date range", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop); // Oct 1 - Oct 5

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Out of bounds activity",
          scheduledDate: "2026-10-08", // Outside Oct 1 - Oct 5
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Scheduled date must be within stop date range");
    });

    it("should return 400 when time slot overlaps with another activity on same day", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop);
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([mockActivity1]); // 09:00 - 12:00

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Overlapping Activity",
          scheduledDate: "2026-10-01",
          startTime: "10:30", // Overlaps 09:00 - 12:00
          endTime: "13:30",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Time slot overlaps with an existing activity on this day");
    });

    it("should return 201 and create Google-sourced activity", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop);
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([]);
      (placesService.getOrFetchPlaceByGoogleId as jest.Mock).mockResolvedValue(mockPlace);
      (prisma.stopActivity.create as jest.Mock).mockResolvedValue(mockActivity1);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          name: "Amber Fort Visit",
          category: "SIGHTSEEING",
          googlePlaceId: "ChIJLbZ_amber_fort",
          description: "Morning fort tour",
          scheduledDate: "2026-10-01",
          startTime: "09:00",
          endTime: "12:00",
          estimatedCost: 500,
          notes: "Book online tickets",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockActivity1.id);
      expect(res.body.data.name).toBe("Amber Fort Visit");
      expect(res.body.data.category).toBe("SIGHTSEEING");
      expect(placesService.getOrFetchPlaceByGoogleId).toHaveBeenCalledWith("ChIJLbZ_amber_fort");
    });

    it("should return 201 and create Custom activity without googlePlaceId", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop);
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.stopActivity.create as jest.Mock).mockResolvedValue(mockActivity2);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          name: "Check into hotel",
          category: "CUSTOM",
          scheduledDate: "2026-10-01",
          startTime: "14:00",
          endTime: "15:00",
          estimatedCost: 0,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.category).toBe("CUSTOM");
      expect(placesService.getOrFetchPlaceByGoogleId).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/trips/:tripId/stops/:stopId/activities", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get(
        `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`
      );
      expect(res.status).toBe(401);
    });

    it("should return 403 for unauthorized stranger", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 with list of activities for viewer", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop);
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([
        mockActivity1,
        mockActivity2,
      ]);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe(mockActivity1.id);
      expect(res.body.data[1].id).toBe(mockActivity2.id);
    });
  });

  describe("PATCH /api/trips/:tripId/stops/:stopId/activities/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
        )
        .send({ estimatedCost: 600 });
      expect(res.status).toBe(401);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
        )
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ estimatedCost: 600 });

      expect(res.status).toBe(403);
    });

    it("should return 404 when activity does not exist", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stopActivity.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/invalid-act-id`
        )
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ estimatedCost: 600 });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Activity not found");
    });

    it("should return 400 when updated time slot overlaps with another activity", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stopActivity.findFirst as jest.Mock).mockResolvedValue(mockActivity2); // 14:00 - 15:00
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([mockActivity1]); // 09:00 - 12:00

      const res = await request(app)
        .patch(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity2.id}`
        )
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          startTime: "11:00", // Now overlaps 09:00 - 12:00
          endTime: "13:00",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Time slot overlaps with an existing activity on this day");
    });

    it("should return 200 and update activity", async () => {
      const updatedActivity = {
        ...mockActivity1,
        startTime: "10:00",
        estimatedCost: 600,
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stopActivity.findFirst as jest.Mock).mockResolvedValue(mockActivity1);
      (prisma.stopActivity.findMany as jest.Mock).mockResolvedValue([mockActivity2]);
      (prisma.stopActivity.update as jest.Mock).mockResolvedValue(updatedActivity);

      const res = await request(app)
        .patch(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
        )
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          startTime: "10:00",
          estimatedCost: 600,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.estimatedCost).toBe(600);
      expect(res.body.data.startTime).toBe("10:00");
    });
  });

  describe("DELETE /api/trips/:tripId/stops/:stopId/activities/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).delete(
        `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
      );
      expect(res.status).toBe(401);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
        )
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 204 and delete activity", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stopActivity.findFirst as jest.Mock).mockResolvedValue(mockActivity1);
      (prisma.stopActivity.delete as jest.Mock).mockResolvedValue(mockActivity1);

      const res = await request(app)
        .delete(
          `/api/trips/${mockTrip.id}/stops/${mockStop.id}/activities/${mockActivity1.id}`
        )
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(204);
      expect(prisma.stopActivity.delete).toHaveBeenCalledWith({
        where: { id: mockActivity1.id },
      });
    });
  });
});
