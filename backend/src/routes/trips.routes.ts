import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireTripAccess } from "../middleware/trip-access.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createTripSchema,
  updateTripSchema,
  updateTripStatusSchema,
  listTripsQuerySchema,
} from "../schemas/trip.schema";
import * as tripsController from "../controllers/trips.controller";
import sharingRoutes from "./sharing.routes";
import { updateTripVisibilitySchema } from "../schemas/sharing.schema";
import stopsRoutes from "./stops.routes";
import stopActivitiesRoutes from "./stop-activities.routes";
import expensesRoutes from "./expenses.routes";

const router = Router();

// Create trip
router.post(
  "/",
  authenticate,
  validate(createTripSchema),
  tripsController.create
);

// List user's trips
router.get(
  "/",
  authenticate,
  validate(listTripsQuerySchema),
  tripsController.list
);

// Mount sharing, stops, activities & expenses routes
router.use("/", sharingRoutes);
router.use("/", stopsRoutes);
router.use("/", stopActivitiesRoutes);
router.use("/", expensesRoutes);

// Get single trip with stops, activities, expenses
router.get(
  "/:id",
  authenticate,
  requireTripAccess("VIEW"),
  tripsController.getById
);

// Update trip status (owner only)
router.patch(
  "/:id/status",
  authenticate,
  requireTripAccess("OWNER"),
  validate(updateTripStatusSchema),
  tripsController.updateStatus
);

// Update trip visibility (owner only)
router.patch(
  "/:id/visibility",
  authenticate,
  requireTripAccess("OWNER"),
  validate(updateTripVisibilitySchema),
  tripsController.updateVisibility
);

// Update trip
router.patch(
  "/:id",
  authenticate,
  requireTripAccess("EDIT"),
  validate(updateTripSchema),
  tripsController.update
);

// Delete trip (owner only)
router.delete(
  "/:id",
  authenticate,
  requireTripAccess("OWNER"),
  tripsController.deleteTrip
);


export default router;

