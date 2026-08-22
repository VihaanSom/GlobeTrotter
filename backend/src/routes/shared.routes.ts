import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  getSharedTripBySlugSchema,
  copySharedTripSchema,
} from "../schemas/sharing.schema";
import * as sharingController from "../controllers/sharing.controller";

const router = Router();

// GET /api/shared (public community trips list)
router.get("/", sharingController.listPublicTrips);

// GET /api/shared/:slug (public, no auth)
router.get(
  "/:slug",
  validate(getSharedTripBySlugSchema),
  sharingController.getPublicTrip
);

// POST /api/shared/:slug/copy (authenticated)
router.post(
  "/:slug/copy",
  authenticate,
  validate(copySharedTripSchema),
  sharingController.copyPublicTrip
);

export default router;
