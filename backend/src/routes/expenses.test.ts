import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    trip: {
      findUnique: jest.fn(),
    },
    stop: {
      findFirst: jest.fn(),
    },
    expense: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

describe("Expenses & Budget Computation Endpoints (Task A6)", () => {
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
    totalBudget: 10000,
    currency: "INR",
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
    place: {
      id: "place-uuid-001",
      name: "Jaipur",
    },
  };

  const mockExpense1 = {
    id: "expense-uuid-001",
    tripId: mockTrip.id,
    stopId: mockStop.id,
    category: "TRANSPORT" as const,
    description: "Train tickets Jaipur-Udaipur",
    amount: 2500,
    currency: "INR",
    date: new Date("2026-10-04T00:00:00.000Z"),
    createdAt: new Date(),
    updatedAt: new Date(),
    stop: mockStop,
  };

  const mockExpense2 = {
    id: "expense-uuid-002",
    tripId: mockTrip.id,
    stopId: null,
    category: "FOOD" as const,
    description: "Traditional Rajasthani Thali",
    amount: 1500,
    currency: "INR",
    date: new Date("2026-10-02T00:00:00.000Z"),
    createdAt: new Date(),
    updatedAt: new Date(),
    stop: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/trips/:tripId/expenses", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .send({
          category: "TRANSPORT",
          description: "Train tickets",
          amount: 2500,
          date: "2026-10-04",
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          category: "TRANSPORT",
          description: "Train tickets",
          amount: 2500,
          date: "2026-10-04",
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain("Edit permission required");
    });

    it("should return 400 when required fields are missing", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          description: "Missing category and amount",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 400 when amount is negative", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          category: "FOOD",
          description: "Lunch",
          amount: -50,
          date: "2026-10-04",
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors).toEqual(
        expect.arrayContaining([
          expect.stringContaining("greater than or equal to 0"),
        ])
      );
    });

    it("should return 404 when specified stopId does not belong to trip", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          category: "STAY",
          description: "Hotel",
          amount: 5000,
          date: "2026-10-02",
          stopId: "invalid-stop-id",
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Stop not found in this trip");
    });

    it("should return 201 and create expense successfully", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.stop.findFirst as jest.Mock).mockResolvedValue(mockStop);
      (prisma.expense.create as jest.Mock).mockResolvedValue(mockExpense1);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({
          category: "TRANSPORT",
          description: "Train tickets Jaipur-Udaipur",
          amount: 2500,
          currency: "INR",
          date: "2026-10-04",
          stopId: mockStop.id,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockExpense1.id);
      expect(res.body.data.amount).toBe(2500);
      expect(prisma.expense.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          tripId: mockTrip.id,
          stopId: mockStop.id,
          category: "TRANSPORT",
          amount: 2500,
          currency: "INR",
        }),
        include: {
          stop: {
            include: {
              place: true,
            },
          },
        },
      });
    });

    it("should allow collaborator with EDIT share to create expense", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.create as jest.Mock).mockResolvedValue(mockExpense2);

      const res = await request(app)
        .post(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          category: "FOOD",
          description: "Traditional Rajasthani Thali",
          amount: 1500,
          date: "2026-10-02",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.category).toBe("FOOD");
    });
  });

  describe("GET /api/trips/:tripId/expenses", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get(`/api/trips/${mockTrip.id}/expenses`);
      expect(res.status).toBe(401);
    });

    it("should return 403 for unauthorized stranger", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/expenses`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 with paginated list of expenses for viewer", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.count as jest.Mock).mockResolvedValue(2);
      (prisma.expense.findMany as jest.Mock).mockResolvedValue([
        mockExpense1,
        mockExpense2,
      ]);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/expenses?page=1&limit=10`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta).toEqual({
        page: 1,
        limit: 10,
        total: 2,
      });
    });

    it("should filter expenses by category", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.count as jest.Mock).mockResolvedValue(1);
      (prisma.expense.findMany as jest.Mock).mockResolvedValue([mockExpense1]);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/expenses?category=TRANSPORT`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(prisma.expense.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            tripId: mockTrip.id,
            category: "TRANSPORT",
          }),
        })
      );
    });
  });

  describe("PATCH /api/trips/:tripId/expenses/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`)
        .send({ amount: 3000 });
      expect(res.status).toBe(401);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ amount: 3000 });

      expect(res.status).toBe(403);
    });

    it("should return 404 when expense not found", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.findFirst as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/expenses/non-existent-id`)
        .set("Authorization", `Bearer ${ownerToken}`)
        .send({ amount: 3000 });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Expense not found");
    });

    it("should return 200 and update expense", async () => {
      const updatedExpense = {
        ...mockExpense1,
        amount: 3000,
        description: "Updated Train tickets",
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.findFirst as jest.Mock).mockResolvedValue(mockExpense1);
      (prisma.expense.update as jest.Mock).mockResolvedValue(updatedExpense);

      const res = await request(app)
        .patch(`/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`)
        .set("Authorization", `Bearer ${editorToken}`)
        .send({
          amount: 3000,
          description: "Updated Train tickets",
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.amount).toBe(3000);
      expect(res.body.data.description).toBe("Updated Train tickets");
    });
  });

  describe("DELETE /api/trips/:tripId/expenses/:id", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).delete(
        `/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`
      );
      expect(res.status).toBe(401);
    });

    it("should return 403 when user has VIEW permission only", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 204 and delete expense", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);
      (prisma.expense.findFirst as jest.Mock).mockResolvedValue(mockExpense1);
      (prisma.expense.delete as jest.Mock).mockResolvedValue(mockExpense1);

      const res = await request(app)
        .delete(`/api/trips/${mockTrip.id}/expenses/${mockExpense1.id}`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(204);
      expect(prisma.expense.delete).toHaveBeenCalledWith({
        where: { id: mockExpense1.id },
      });
    });
  });

  describe("GET /api/trips/:tripId/budget", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get(`/api/trips/${mockTrip.id}/budget`);
      expect(res.status).toBe(401);
    });

    it("should return 403 for unauthorized stranger", async () => {
      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(mockTrip);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/budget`)
        .set("Authorization", `Bearer ${strangerToken}`);

      expect(res.status).toBe(403);
    });

    it("should return 200 and compute correct budget breakdown, totals, and perDay when under budget", async () => {
      const tripWithDetails = {
        ...mockTrip,
        totalBudget: 10000,
        currency: "INR",
        stops: [
          {
            id: mockStop.id,
            stopActivities: [
              {
                id: "act-1",
                scheduledDate: new Date("2026-10-02T00:00:00.000Z"),
                estimatedCost: 800,
              },
              {
                id: "act-2",
                scheduledDate: new Date("2026-10-04T00:00:00.000Z"),
                estimatedCost: 1200,
              },
            ],
          },
        ],
        expenses: [mockExpense1, mockExpense2], // 2500 (TRANSPORT, Oct 4) + 1500 (FOOD, Oct 2)
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(tripWithDetails);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/budget`)
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const budgetData = res.body.data;
      expect(budgetData.totalBudget).toBe(10000);
      // totalEstimatedCost: 2500 (exp1) + 1500 (exp2) + 800 (act1) + 1200 (act2) = 6000
      expect(budgetData.totalEstimatedCost).toBe(6000);
      expect(budgetData.isOverBudget).toBe(false);
      expect(budgetData.overBudgetAmount).toBe(0);
      expect(budgetData.currency).toBe("INR");

      // Category breakdown
      expect(budgetData.breakdown).toEqual({
        TRANSPORT: 2500,
        STAY: 0,
        FOOD: 1500,
        ACTIVITY: 2000, // 800 + 1200
        OTHER: 0,
      });

      // Per day aggregation:
      // Oct 02: 800 (act1) + 1500 (exp2) = 2300
      // Oct 04: 1200 (act2) + 2500 (exp1) = 3700
      expect(budgetData.perDay).toEqual([
        {
          date: "2026-10-02",
          activities: 800,
          expenses: 1500,
          total: 2300,
        },
        {
          date: "2026-10-04",
          activities: 1200,
          expenses: 2500,
          total: 3700,
        },
      ]);
    });

    it("should set isOverBudget to true and calculate overBudgetAmount when total exceeds budget", async () => {
      const tripWithDetails = {
        ...mockTrip,
        totalBudget: 4000, // Lower budget
        currency: "INR",
        stops: [
          {
            id: mockStop.id,
            stopActivities: [
              {
                id: "act-1",
                scheduledDate: new Date("2026-10-02T00:00:00.000Z"),
                estimatedCost: 1000,
              },
            ],
          },
        ],
        expenses: [mockExpense1, mockExpense2], // 2500 + 1500 = 4000 (total with activities = 5000)
      };

      (prisma.trip.findUnique as jest.Mock).mockResolvedValue(tripWithDetails);

      const res = await request(app)
        .get(`/api/trips/${mockTrip.id}/budget`)
        .set("Authorization", `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const budgetData = res.body.data;
      expect(budgetData.totalBudget).toBe(4000);
      expect(budgetData.totalEstimatedCost).toBe(5000);
      expect(budgetData.isOverBudget).toBe(true);
      expect(budgetData.overBudgetAmount).toBe(1000);
    });
  });
});
