import { Request, Response, NextFunction } from "express";
import { expensesService } from "../services/expenses.service";

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const expense = await expensesService.createExpense(tripId, req.body);
    res.status(201).json({
      success: true,
      data: expense,
    });
  } catch (error) {
    next(error);
  }
}

export async function list(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const result = await expensesService.listExpenses(
      tripId,
      req.query as any
    );
    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const expenseId = req.params.id as string;
    const updated = await expensesService.updateExpense(
      tripId,
      expenseId,
      req.body
    );
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteExpense(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const expenseId = req.params.id as string;
    await expensesService.deleteExpense(tripId, expenseId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getBudget(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tripId = req.params.tripId as string;
    const budget = await expensesService.getTripBudget(tripId);
    res.status(200).json({
      success: true,
      data: budget,
    });
  } catch (error) {
    next(error);
  }
}
