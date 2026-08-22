import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

describe("User Profile Endpoints (Task B1)", () => {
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
});
