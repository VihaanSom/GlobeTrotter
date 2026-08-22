import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireTripAccess } from "../middleware/trip-access.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createStopActivitySchema,
  updateStopActivitySchema,
} from "../schemas/stop-activity.schema";
import * as stopActivitiesController from "../controllers/stop-activities.controller";

const router = Router({ mergeParams: true });

// Create activity for a stop
router.post(
  "/:tripId/stops/:stopId/activities",
  authenticate,
  requireTripAccess("EDIT"),
  validate(createStopActivitySchema),
  stopActivitiesController.create
);

// List activities for a stop
router.get(
  "/:tripId/stops/:stopId/activities",
  authenticate,
  requireTripAccess("VIEW"),
  stopActivitiesController.list
);

// Update activity
router.patch(
  "/:tripId/stops/:stopId/activities/:id",
  authenticate,
  requireTripAccess("EDIT"),
  validate(updateStopActivitySchema),
  stopActivitiesController.update
);

// Delete activity
router.delete(
  "/:tripId/stops/:stopId/activities/:id",
  authenticate,
  requireTripAccess("EDIT"),
  stopActivitiesController.deleteActivity
);

export default router;
