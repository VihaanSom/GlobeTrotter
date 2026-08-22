import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { placesService } from "../services/places.service";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    place: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    savedPlace: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

// Mock placesService
jest.mock("../services/places.service", () => ({
  placesService: {
    getOrFetchPlaceByGoogleId: jest.fn(),
  },
}));

describe("User Profile & Saved Places Endpoints (Task B1 & B2)", () => {
  const mockUser = {
    id: "123e4567-e89b-12d3-a456-426614174000",
    email: "testuser@example.com",
    firstName: "Test",
    lastName: "User",
    avatarUrl: "https://example.com/avatar.jpg",
    role: "USER" as const,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const mockPlace = {
    id: "223e4567-e89b-12d3-a456-426614174001",
    googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
    name: "Jaipur",
    formattedAddress: "Jaipur, Rajasthan, India",
    city: "Jaipur",
    country: "India",
    latitude: 26.9124,
    longitude: 75.7873,
    photoRef: "AUacShi_test",
    types: ["locality", "political"],
    rating: 4.3,
    priceLevel: null,
    cachedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const mockSavedPlace = {
    id: "323e4567-e89b-12d3-a456-426614174002",
    userId: mockUser.id,
    placeId: mockPlace.id,
    place: mockPlace,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const validToken = signAccessToken({
    id: mockUser.id,
    email: mockUser.email,
    role: mockUser.role,
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/users/me", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app).get("/api/users/me");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 401 when token is invalid or expired", async () => {
      const res = await request(app)
        .get("/api/users/me")
        .set("Authorization", "Bearer invalid.token.value");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: Invalid or expired token",
      });
    });

    it("should return 200 with user profile when valid token is provided", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        id: mockUser.id,
        email: mockUser.email,
        firstName: mockUser.firstName,
        lastName: mockUser.lastName,
        avatarUrl: mockUser.avatarUrl,
        role: mockUser.role,
        createdAt: mockUser.createdAt.toISOString(),
        updatedAt: mockUser.updatedAt.toISOString(),
      });
      expect(res.body.data).not.toHaveProperty("passwordHash");
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        select: expect.any(Object),
      });
    });

    it("should return 404 if authenticated user is not found in database", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "User not found",
      });
    });
  });

  describe("PATCH /api/users/me", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app)
        .patch("/api/users/me")
        .send({ firstName: "Updated" });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 400 when invalid input is provided", async () => {
      const res = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          avatarUrl: "not-a-valid-url",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
      expect(res.body.errors).toBeDefined();
    });

    it("should return 400 when firstName exceeds max length of 50", async () => {
      const res = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          firstName: "a".repeat(51),
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 and update user profile fields", async () => {
      const updatedMockUser = {
        ...mockUser,
        firstName: "Johnny",
        lastName: "Smith",
        avatarUrl: "https://example.com/new-avatar.png",
        updatedAt: new Date("2026-01-02T00:00:00.000Z"),
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedMockUser);

      const res = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          firstName: "Johnny",
          lastName: "Smith",
          avatarUrl: "https://example.com/new-avatar.png",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        id: updatedMockUser.id,
        email: updatedMockUser.email,
        firstName: "Johnny",
        lastName: "Smith",
        avatarUrl: "https://example.com/new-avatar.png",
        role: updatedMockUser.role,
        createdAt: updatedMockUser.createdAt.toISOString(),
        updatedAt: updatedMockUser.updatedAt.toISOString(),
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          firstName: "Johnny",
          lastName: "Smith",
          avatarUrl: "https://example.com/new-avatar.png",
        },
        select: expect.any(Object),
      });
    });

    it("should allow clearing avatarUrl by sending null or empty string", async () => {
      const userWithClearedAvatar = {
        ...mockUser,
        avatarUrl: null,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(userWithClearedAvatar);

      const res = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          avatarUrl: null,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.avatarUrl).toBeNull();
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          avatarUrl: null,
        },
        select: expect.any(Object),
      });
    });

    it("should return 404 if user to update does not exist", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`)
        .send({
          firstName: "NewName",
        });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "User not found",
      });
    });
  });

  describe("DELETE /api/users/me", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app).delete("/api/users/me");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 204 and hard delete the user account", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.delete as jest.Mock).mockResolvedValue(mockUser);

      const res = await request(app)
        .delete("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(204);
      expect(res.text).toBe("");
      expect(prisma.user.delete).toHaveBeenCalledWith({
        where: { id: mockUser.id },
      });
    });

    it("should return 404 if user to delete does not exist", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .delete("/api/users/me")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "User not found",
      });
    });
  });

  describe("POST /api/users/me/saved-places (Task B2)", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app)
        .post("/api/users/me/saved-places")
        .send({ googlePlaceId: mockPlace.googlePlaceId });

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 400 when googlePlaceId is missing or empty", async () => {
      const res = await request(app)
        .post("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ googlePlaceId: "" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 201 and saved place when saving a new place", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (placesService.getOrFetchPlaceByGoogleId as jest.Mock).mockResolvedValue(mockPlace);
      (prisma.savedPlace.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.savedPlace.create as jest.Mock).mockResolvedValue(mockSavedPlace);

      const res = await request(app)
        .post("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ googlePlaceId: mockPlace.googlePlaceId });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual({
        id: mockSavedPlace.id,
        userId: mockSavedPlace.userId,
        placeId: mockSavedPlace.placeId,
        place: {
          id: mockPlace.id,
          googlePlaceId: mockPlace.googlePlaceId,
          name: mockPlace.name,
          formattedAddress: mockPlace.formattedAddress,
          city: mockPlace.city,
          country: mockPlace.country,
          latitude: mockPlace.latitude,
          longitude: mockPlace.longitude,
          photoRef: mockPlace.photoRef,
          types: mockPlace.types,
          rating: mockPlace.rating,
          priceLevel: mockPlace.priceLevel,
          cachedAt: mockPlace.cachedAt.toISOString(),
        },
        createdAt: mockSavedPlace.createdAt.toISOString(),
      });
      expect(placesService.getOrFetchPlaceByGoogleId).toHaveBeenCalledWith(
        mockPlace.googlePlaceId
      );
      expect(prisma.savedPlace.create).toHaveBeenCalledWith({
        data: {
          userId: mockUser.id,
          placeId: mockPlace.id,
        },
        include: {
          place: true,
        },
      });
    });

    it("should return 409 Conflict if place is already saved by user", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (placesService.getOrFetchPlaceByGoogleId as jest.Mock).mockResolvedValue(mockPlace);
      (prisma.savedPlace.findUnique as jest.Mock).mockResolvedValue(mockSavedPlace);

      const res = await request(app)
        .post("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ googlePlaceId: mockPlace.googlePlaceId });

      expect(res.status).toBe(409);
      expect(res.body).toEqual({
        success: false,
        message: "Place already saved",
      });
    });

    it("should return 404 if user not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`)
        .send({ googlePlaceId: mockPlace.googlePlaceId });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "User not found",
      });
    });
  });

  describe("GET /api/users/me/saved-places (Task B2)", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app).get("/api/users/me/saved-places");

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 200 with list of saved places", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.savedPlace.findMany as jest.Mock).mockResolvedValue([mockSavedPlace]);

      const res = await request(app)
        .get("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].place.name).toBe("Jaipur");
      expect(prisma.savedPlace.findMany).toHaveBeenCalledWith({
        where: { userId: mockUser.id },
        include: { place: true },
        orderBy: { createdAt: "desc" },
      });
    });

    it("should return 404 if user not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get("/api/users/me/saved-places")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "User not found",
      });
    });
  });

  describe("DELETE /api/users/me/saved-places/:placeId (Task B2)", () => {
    it("should return 401 when no authorization header is provided", async () => {
      const res = await request(app).delete(
        `/api/users/me/saved-places/${mockPlace.id}`
      );

      expect(res.status).toBe(401);
      expect(res.body).toEqual({
        success: false,
        message: "Unauthorized: No token provided",
      });
    });

    it("should return 204 when unsaving a place successfully by placeId", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.savedPlace.findFirst as jest.Mock).mockResolvedValue(mockSavedPlace);
      (prisma.savedPlace.delete as jest.Mock).mockResolvedValue(mockSavedPlace);

      const res = await request(app)
        .delete(`/api/users/me/saved-places/${mockPlace.id}`)
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(204);
      expect(res.text).toBe("");
      expect(prisma.savedPlace.delete).toHaveBeenCalledWith({
        where: { id: mockSavedPlace.id },
      });
    });

    it("should return 404 if saved place is not found", async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.savedPlace.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .delete(`/api/users/me/saved-places/${mockPlace.id}`)
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({
        success: false,
        message: "Saved place not found",
      });
    });
  });
});
