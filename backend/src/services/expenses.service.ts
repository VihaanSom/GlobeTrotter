import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error-handler.middleware";
import {
  CreateExpenseInput,
  UpdateExpenseInput,
  ListExpensesQuery,
} from "../schemas/expense.schema";

export class ExpensesService {
  async createExpense(tripId: string, input: CreateExpenseInput) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    if (input.stopId) {
      const stop = await prisma.stop.findFirst({
        where: { id: input.stopId, tripId },
      });

      if (!stop) {
        throw new AppError("Stop not found in this trip", 404);
      }
    }

    const expense = await prisma.expense.create({
      data: {
        tripId,
        stopId: input.stopId ?? null,
        category: input.category,
        description: input.description.trim(),
        amount: input.amount,
        currency: input.currency ?? trip.currency ?? "INR",
        date: new Date(input.date),
      },
      include: {
        stop: {
          include: {
            place: true,
          },
        },
      },
    });

    return expense;
  }

  async listExpenses(tripId: string, query: ListExpensesQuery) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    const { category, stopId, page = 1, limit = 50 } = query;
    const skip = (page - 1) * limit;

    const where: any = { tripId };
    if (category) where.category = category;
    if (stopId) where.stopId = stopId;

    const [total, expenses] = await Promise.all([
      prisma.expense.count({ where }),
      prisma.expense.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: "asc" },
        include: {
          stop: {
            include: {
              place: true,
            },
          },
        },
      }),
    ]);

    return {
      data: expenses,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async updateExpense(
    tripId: string,
    expenseId: string,
    input: UpdateExpenseInput
  ) {
    const existing = await prisma.expense.findFirst({
      where: { id: expenseId, tripId },
    });

    if (!existing) {
      throw new AppError("Expense not found", 404);
    }

    if (input.stopId) {
      const stop = await prisma.stop.findFirst({
        where: { id: input.stopId, tripId },
      });

      if (!stop) {
        throw new AppError("Stop not found in this trip", 404);
      }
    }

    const updated = await prisma.expense.update({
      where: { id: expenseId },
      data: {
        ...(input.category !== undefined && { category: input.category }),
        ...(input.description !== undefined && {
          description: input.description.trim(),
        }),
        ...(input.amount !== undefined && { amount: input.amount }),
        ...(input.currency !== undefined && { currency: input.currency }),
        ...(input.date !== undefined && { date: new Date(input.date) }),
        ...(input.stopId !== undefined && { stopId: input.stopId }),
      },
      include: {
        stop: {
          include: {
            place: true,
          },
        },
      },
    });

    return updated;
  }

  async deleteExpense(tripId: string, expenseId: string): Promise<void> {
    const existing = await prisma.expense.findFirst({
      where: { id: expenseId, tripId },
    });

    if (!existing) {
      throw new AppError("Expense not found", 404);
    }

    await prisma.expense.delete({
      where: { id: expenseId },
    });
  }

  async getTripBudget(tripId: string) {
    const trip = await prisma.trip.findUnique({
      where: { id: tripId },
      include: {
        stops: {
          include: {
            stopActivities: true,
          },
        },
        expenses: true,
      },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404);
    }

    const currency = trip.currency ?? "INR";

    const breakdown: Record<string, number> = {
      TRANSPORT: 0,
      STAY: 0,
      FOOD: 0,
      ACTIVITY: 0,
      OTHER: 0,
    };

    let totalExpensesAmount = 0;
    const dayMap = new Map<string, { activities: number; expenses: number }>();

    for (const exp of trip.expenses) {
      totalExpensesAmount += exp.amount;
      if (breakdown[exp.category] !== undefined) {
        breakdown[exp.category] += exp.amount;
      } else {
        breakdown[exp.category] = exp.amount;
      }

      const dateStr = exp.date.toISOString().split("T")[0];
      if (!dayMap.has(dateStr)) {
        dayMap.set(dateStr, { activities: 0, expenses: 0 });
      }
      dayMap.get(dateStr)!.expenses += exp.amount;
    }

    let totalActivitiesCost = 0;
    let totalStopsBudget = 0;
    for (const stop of trip.stops) {
      if (stop.budget) {
        totalStopsBudget += stop.budget;
        breakdown.OTHER += stop.budget;

        const dateStr = stop.arrivalDate.toISOString().split("T")[0];
        if (!dayMap.has(dateStr)) {
          dayMap.set(dateStr, { activities: 0, expenses: 0 });
        }
        dayMap.get(dateStr)!.expenses += stop.budget; // Count stop budget as an expense for the day
      }

      for (const act of stop.stopActivities) {
        totalActivitiesCost += act.estimatedCost;
        breakdown.ACTIVITY += act.estimatedCost;

        const dateStr = act.scheduledDate.toISOString().split("T")[0];
        if (!dayMap.has(dateStr)) {
          dayMap.set(dateStr, { activities: 0, expenses: 0 });
        }
        dayMap.get(dateStr)!.activities += act.estimatedCost;
      }
    }

    const totalEstimatedCost = totalExpensesAmount + totalActivitiesCost + totalStopsBudget;

    let totalBudget = trip.totalBudget ?? 0;
    if (totalBudget === 0) {
      totalBudget = totalStopsBudget;
    }

    const isOverBudget =
      totalBudget > 0 ? totalEstimatedCost > totalBudget : false;
    const overBudgetAmount =
      totalBudget > 0 && totalEstimatedCost > totalBudget
        ? totalEstimatedCost - totalBudget
        : 0;

    const perDay = Array.from(dayMap.entries())
      .map(([date, counts]) => ({
        date,
        activities: counts.activities,
        expenses: counts.expenses,
        total: counts.activities + counts.expenses,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalBudget,
      totalEstimatedCost,
      isOverBudget,
      overBudgetAmount,
      currency,
      breakdown,
      perDay,
    };
  }
}

export const expensesService = new ExpensesService();
