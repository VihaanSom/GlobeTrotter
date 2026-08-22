import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  updateUserSchema,
  savePlaceSchema,
  deleteSavedPlaceSchema,
} from "../schemas/user.schema";
import * as usersController from "../controllers/users.controller";

const router = Router();

router.get("/me", authenticate, usersController.getMe);
router.patch(
  "/me",
  authenticate,
  validate(updateUserSchema),
  usersController.updateMe
);
router.delete("/me", authenticate, usersController.deleteMe);

// Saved Places
router.post(
  "/me/saved-places",
  authenticate,
  validate(savePlaceSchema),
  usersController.savePlace
);
router.get("/me/saved-places", authenticate, usersController.getSavedPlaces);
router.delete(
  "/me/saved-places/:placeId",
  authenticate,
  validate(deleteSavedPlaceSchema),
  usersController.deleteSavedPlace
);

export default router;

