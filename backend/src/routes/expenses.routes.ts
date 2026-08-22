import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireTripAccess } from "../middleware/trip-access.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuerySchema,
} from "../schemas/expense.schema";
import * as expensesController from "../controllers/expenses.controller";

const router = Router({ mergeParams: true });

// Create expense
router.post(
  "/:tripId/expenses",
  authenticate,
  requireTripAccess("EDIT"),
  validate(createExpenseSchema),
  expensesController.create
);

// List expenses with optional category/stopId filters & pagination
router.get(
  "/:tripId/expenses",
  authenticate,
  requireTripAccess("VIEW"),
  validate(listExpensesQuerySchema),
  expensesController.list
);

// Update expense
router.patch(
  "/:tripId/expenses/:id",
  authenticate,
  requireTripAccess("EDIT"),
  validate(updateExpenseSchema),
  expensesController.update
);

// Delete expense
router.delete(
  "/:tripId/expenses/:id",
  authenticate,
  requireTripAccess("EDIT"),
  expensesController.deleteExpense
);

// Get trip budget computation & breakdown
router.get(
  "/:tripId/budget",
  authenticate,
  requireTripAccess("VIEW"),
  expensesController.getBudget
);

export default router;
