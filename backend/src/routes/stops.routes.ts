import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireTripAccess } from "../middleware/trip-access.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createStopSchema,
  updateStopSchema,
  reorderStopsSchema,
} from "../schemas/stop.schema";
import * as stopsController from "../controllers/stops.controller";

const router = Router({ mergeParams: true });

// Create a stop for a trip
router.post(
  "/:tripId/stops",
  authenticate,
  requireTripAccess("EDIT"),
  validate(createStopSchema),
  stopsController.create
);

// List all stops for a trip
router.get(
  "/:tripId/stops",
  authenticate,
  requireTripAccess("VIEW"),
  stopsController.list
);

// Reorder stops in a trip (must be defined before /:id)
router.patch(
  "/:tripId/stops/reorder",
  authenticate,
  requireTripAccess("EDIT"),
  validate(reorderStopsSchema),
  stopsController.reorder
);

// Update a stop
router.patch(
  "/:tripId/stops/:id",
  authenticate,
  requireTripAccess("EDIT"),
  validate(updateStopSchema),
  stopsController.update
);

// Delete a stop
router.delete(
  "/:tripId/stops/:id",
  authenticate,
  requireTripAccess("EDIT"),
  stopsController.deleteStop
);

export default router;
