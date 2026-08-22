import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  autocompleteQuerySchema,
  getPlaceByGoogleIdSchema,
  nearbyPlacesQuerySchema,
  photoQuerySchema,
  textSearchQuerySchema,
} from "../schemas/place.schema";
import * as placesController from "../controllers/places.controller";

const router = Router();

// Text search
router.get(
  "/search",
  authenticate,
  validate(textSearchQuerySchema),
  placesController.textSearch
);

// Autocomplete suggestions
router.get(
  "/autocomplete",
  // authenticate, // Temp bypass until Dev A finishes auth
  validate(autocompleteQuerySchema),
  placesController.autocomplete
);

// Nearby attractions/places search
router.get(
  "/nearby",
  authenticate,
  validate(nearbyPlacesQuerySchema),
  placesController.getNearby
);

// Place photo proxy
router.get(
  "/photo",
  authenticate,
  validate(photoQuerySchema),
  placesController.getPhoto
);

// Get place details by googlePlaceId (cached or fetched)
router.get(
  "/:googlePlaceId",
  authenticate,
  validate(getPlaceByGoogleIdSchema),
  placesController.getPlaceByGoogleId
);

export default router;
