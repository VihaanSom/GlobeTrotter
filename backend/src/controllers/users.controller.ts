import { Request, Response, NextFunction } from "express";
import { usersService } from "../services/users.service";

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const user = await usersService.getProfile(userId);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const updatedUser = await usersService.updateProfile(userId, req.body);
    res.status(200).json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    await usersService.deleteAccount(userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function savePlace(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const { googlePlaceId } = req.body;
    const savedPlace = await usersService.savePlace(userId, googlePlaceId);
    res.status(201).json({
      success: true,
      data: savedPlace,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSavedPlaces(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const savedPlaces = await usersService.getSavedPlaces(userId);
    res.status(200).json({
      success: true,
      data: savedPlaces,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteSavedPlace(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const placeId = req.params.placeId as string;
    await usersService.deleteSavedPlace(userId, placeId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}


