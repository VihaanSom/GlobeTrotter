import request from "supertest";
import express, { Request, Response } from "express";
import app from "../index";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/roles.middleware";
import { signAccessToken } from "../lib/jwt";
import { Role } from "@prisma/client";

import { errorHandler } from "../middleware/error-handler.middleware";

jest.setTimeout(30000);

// Protected test endpoint to verify authenticate and requireRole middlewares
const testApp = express();
testApp.use(express.json());
testApp.get("/protected", authenticate, (req: Request, res: Response) => {
  res.status(200).json({ success: true, user: req.user });
});
testApp.get("/admin-only", authenticate, requireRole(Role.ADMIN), (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Admin access granted" });
});
testApp.use(errorHandler);

describe("Auth Module Integration Tests", () => {
  const testUser = {
    email: `test_${Date.now()}@example.com`,
    password: "Password123!",
    firstName: "Test",
    lastName: "User",
  };

  let createdRefreshToken = "";
  let createdAccessToken = "";
  let createdUserId = "";

  beforeAll(async () => {
    // Warm up database connection
    try {
      await prisma.$connect();
    } catch (e) {
      console.warn("DB connect warmup warning:", e);
    }
  });

  afterAll(async () => {
    // Cleanup created test users
    if (createdUserId) {
      try {
        await prisma.user.deleteMany({
          where: {
            email: {
              in: [testUser.email, `duplicate_${testUser.email}`],
            },
          },
        });
      } catch (e) {
        console.warn("Cleanup warning:", e);
      }
    }
    await prisma.$disconnect();
  });

  describe("POST /api/auth/signup", () => {
    it("should successfully signup a new user and return tokens + user info", async () => {
      const res = await request(app).post("/api/auth/signup").send(testUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("accessToken");
      expect(res.body.data).toHaveProperty("refreshToken");
      expect(res.body.data.user).toMatchObject({
        email: testUser.email.toLowerCase(),
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        role: "USER",
      });
      expect(res.body.data.user).not.toHaveProperty("passwordHash");

      createdAccessToken = res.body.data.accessToken;
      createdRefreshToken = res.body.data.refreshToken;
      createdUserId = res.body.data.user.id;
    });

    it("should fail signup if email is already registered (409 Conflict)", async () => {
      const res = await request(app).post("/api/auth/signup").send(testUser);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Email already exists/i);
    });

    it("should fail signup with invalid email or short password (400 Bad Request)", async () => {
      const res = await request(app).post("/api/auth/signup").send({
        email: "not-an-email",
        password: "short",
        firstName: "",
        lastName: "User",
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body).toHaveProperty("errors");
      expect(Array.isArray(res.body.errors)).toBe(true);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should successfully log in with valid credentials", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: testUser.email,
        password: testUser.password,
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("accessToken");
      expect(res.body.data).toHaveProperty("refreshToken");
      expect(res.body.data.user).toMatchObject({
        email: testUser.email.toLowerCase(),
        firstName: testUser.firstName,
        lastName: testUser.lastName,
      });
    });

    it("should fail login with incorrect password (401 Unauthorized)", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: testUser.email,
        password: "WrongPassword!",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Invalid credentials/i);
    });

    it("should fail login with non-existent email (401 Unauthorized)", async () => {
      const res = await request(app).post("/api/auth/login").send({
        email: "nonexistent@example.com",
        password: "Password123!",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Invalid credentials/i);
    });
  });

  describe("POST /api/auth/refresh", () => {
    it("should return new tokens when given a valid refresh token", async () => {
      const res = await request(app).post("/api/auth/refresh").send({
        refreshToken: createdRefreshToken,
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty("accessToken");
      expect(res.body.data).toHaveProperty("refreshToken");
    });

    it("should fail refresh with invalid/expired token (401 Unauthorized)", async () => {
      const res = await request(app).post("/api/auth/refresh").send({
        refreshToken: "invalid.token.here",
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Invalid or expired refresh token/i);
    });
  });

  describe("Middlewares: authenticate & requireRole", () => {
    it("should reject request without Bearer token (401)", async () => {
      const res = await request(testApp).get("/protected");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/No token provided/i);
    });

    it("should reject request with malformed token (401)", async () => {
      const res = await request(testApp)
        .get("/protected")
        .set("Authorization", "Bearer invalidtoken123");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should allow request with valid Bearer token (200)", async () => {
      const res = await request(testApp)
        .get("/protected")
        .set("Authorization", `Bearer ${createdAccessToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user).toMatchObject({
        id: createdUserId,
        email: testUser.email.toLowerCase(),
        role: "USER",
      });
    });

    it("should forbid non-admin user on admin-only route (403)", async () => {
      const userToken = signAccessToken({
        id: "regular-user-id",
        email: "user@example.com",
        role: Role.USER,
      });

      const res = await request(testApp)
        .get("/admin-only")
        .set("Authorization", `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Insufficient permissions/i);
    });

    it("should allow admin user on admin-only route (200)", async () => {
      const adminToken = signAccessToken({
        id: "admin-user-id",
        email: "admin@example.com",
        role: Role.ADMIN,
      });

      const res = await request(testApp)
        .get("/admin-only")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toMatch(/Admin access granted/i);
    });
  });
});
