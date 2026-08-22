import { Request, Response, NextFunction } from "express";
import { placesService } from "../services/places.service";
import {
  AutocompleteQuery,
  NearbyPlacesQuery,
  PhotoQuery,
  TextSearchQuery,
} from "../schemas/place.schema";

export async function textSearch(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { q } = req.query as unknown as TextSearchQuery;
    const places = await placesService.textSearch(q);
    res.status(200).json({
      success: true,
      data: places,
    });
  } catch (error) {
    next(error);
  }
}

export async function autocomplete(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { input, types } = req.query as unknown as AutocompleteQuery;
    const suggestions = await placesService.autocomplete(input, types);
    res.status(200).json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPlaceByGoogleId(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const googlePlaceId = req.params.googlePlaceId as string;
    const place = await placesService.getOrFetchPlaceByGoogleId(googlePlaceId);
    res.status(200).json({
      success: true,
      data: place,
    });
  } catch (error) {
    next(error);
  }
}

export async function getNearby(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { placeId, type, radius } = req.query as unknown as NearbyPlacesQuery;
    const places = await placesService.getNearbyPlaces(placeId, type, radius);
    res.status(200).json({
      success: true,
      data: places,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPhoto(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { photoRef, maxWidth } = req.query as unknown as PhotoQuery;
    const { data, contentType } = await placesService.getPhoto(
      photoRef,
      maxWidth
    );
    res.setHeader("Content-Type", contentType);
    res.status(200).send(data);
  } catch (error) {
    next(error);
  }
}
