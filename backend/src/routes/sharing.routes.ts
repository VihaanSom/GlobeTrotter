import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireTripAccess } from "../middleware/trip-access.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createShareSchema,
  deleteShareSchema,
  listSharesSchema,
  listSharedTripsQuerySchema,
} from "../schemas/sharing.schema";
import * as sharingController from "../controllers/sharing.controller";

const router = Router({ mergeParams: true });

// List trips shared with current user
router.get(
  "/shared-with-me",
  authenticate,
  validate(listSharedTripsQuerySchema),
  sharingController.getSharedWithMe
);

// Shares for a specific trip
router.post(
  "/:tripId/shares",
  authenticate,
  requireTripAccess("OWNER"),
  validate(createShareSchema),
  sharingController.createShare
);

router.get(
  "/:tripId/shares",
  authenticate,
  requireTripAccess("OWNER"),
  validate(listSharesSchema),
  sharingController.listShares
);

router.delete(
  "/:tripId/shares/:id",
  authenticate,
  requireTripAccess("OWNER"),
  validate(deleteShareSchema),
  sharingController.deleteShare
);

export default router;
