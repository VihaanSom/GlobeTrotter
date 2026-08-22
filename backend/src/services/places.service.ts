import { prisma } from "../lib/prisma";
import { env } from "../config/env";
import { googleMapsClient } from "../lib/google-maps";
import { AppError } from "../middleware/error-handler.middleware";

export interface AutocompleteResult {
  googlePlaceId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export class PlacesService {
  async autocomplete(
    input: string,
    types?: string
  ): Promise<AutocompleteResult[]> {
    try {
      const response = await googleMapsClient.placeAutocomplete({
        params: {
          input,
          ...(types && { types: types as any }),
          key: env.GOOGLE_MAPS_API_KEY,
        },
      });

      const predictions = response.data.predictions || [];

      return predictions.map((pred) => ({
        googlePlaceId: pred.place_id,
        description: pred.description,
        mainText: pred.structured_formatting?.main_text || pred.description,
        secondaryText: pred.structured_formatting?.secondary_text || "",
      }));
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      console.error("Google Places Autocomplete error:", error?.message || error);
      throw new AppError("Failed to fetch autocomplete suggestions", 400);
    }
  }

  async getOrFetchPlaceByGoogleId(googlePlaceId: string) {
    // 1. Check local cache first
    const cached = await prisma.place.findUnique({
      where: { googlePlaceId },
    });

    if (cached) {
      return cached;
    }

    // 2. Fetch from Google Place Details API
    try {
      const response = await googleMapsClient.placeDetails({
        params: {
          place_id: googlePlaceId,
          key: env.GOOGLE_MAPS_API_KEY,
        },
      });

      if (!response.data.result) {
        throw new AppError("Place details not found from Google", 404);
      }

      const result = response.data.result;

      // Extract city & country from address components
      let city: string | null = null;
      let country: string | null = null;

      if (result.address_components) {
        for (const comp of result.address_components) {
          const types = comp.types as string[];
          if (types.includes("locality")) {
            city = comp.long_name;
          } else if (!city && types.includes("administrative_area_level_2")) {
            city = comp.long_name;
          } else if (!city && types.includes("administrative_area_level_1")) {
            city = comp.long_name;
          }

          if (types.includes("country")) {
            country = comp.long_name;
          }
        }
      }

      const name = (result.name || "Unknown Place").substring(0, 200);
      const formattedAddress = result.formatted_address
        ? result.formatted_address.substring(0, 300)
        : null;
      const latitude = result.geometry?.location?.lat ?? 0;
      const longitude = result.geometry?.location?.lng ?? 0;
      const photoRef = result.photos?.[0]?.photo_reference ?? null;
      const types = result.types ?? [];
      const rating = result.rating ?? null;
      const priceLevel = result.price_level ?? null;

      const place = await prisma.place.upsert({
        where: { googlePlaceId },
        update: {
          name,
          formattedAddress,
          city: city ? city.substring(0, 50) : null,
          country: country ? country.substring(0, 50) : null,
          latitude,
          longitude,
          photoRef,
          types,
          rating,
          priceLevel,
          cachedAt: new Date(),
        },
        create: {
          googlePlaceId,
          name,
          formattedAddress,
          city: city ? city.substring(0, 50) : null,
          country: country ? country.substring(0, 50) : null,
          latitude,
          longitude,
          photoRef,
          types,
          rating,
          priceLevel,
        },
      });

      return place;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      console.error("Google Place Details error:", error?.message || error);
      throw new AppError("Failed to fetch place details from Google Maps", 400);
    }
  }

  async getNearbyPlaces(placeId: string, type?: string, radius: number = 5000) {
    const basePlace = await prisma.place.findUnique({
      where: { id: placeId },
    });

    if (!basePlace) {
      throw new AppError("Place not found", 404);
    }

    try {
      const response = await googleMapsClient.placesNearby({
        params: {
          location: {
            lat: basePlace.latitude,
            lng: basePlace.longitude,
          },
          radius,
          ...(type && { type: type as any }),
          key: env.GOOGLE_MAPS_API_KEY,
        },
      });

      const results = (response.data.results || []).filter(
        (r) => typeof r.place_id === "string" && r.place_id.length > 0
      );

      const savedPlaces = await Promise.all(
        results.map(async (result) => {
          const googlePlaceId = result.place_id as string;
          const name = (result.name || "Unknown Place").substring(0, 200);
          const formattedAddress = (
            result.vicinity ||
            result.formatted_address ||
            ""
          ).substring(0, 300);
          const latitude = result.geometry?.location?.lat ?? 0;
          const longitude = result.geometry?.location?.lng ?? 0;
          const photoRef = result.photos?.[0]?.photo_reference ?? null;
          const types = result.types ?? [];
          const rating = result.rating ?? null;
          const priceLevel = result.price_level ?? null;

          return prisma.place.upsert({
            where: { googlePlaceId },
            update: {
              name,
              formattedAddress: formattedAddress || null,
              latitude,
              longitude,
              photoRef,
              types,
              rating,
              priceLevel,
              cachedAt: new Date(),
            },
            create: {
              googlePlaceId,
              name,
              formattedAddress: formattedAddress || null,
              latitude,
              longitude,
              photoRef,
              types,
              rating,
              priceLevel,
            },
          });
        })
      );

      return savedPlaces;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      console.error("Google Places Nearby error:", error?.message || error);
      throw new AppError("Failed to fetch nearby places from Google Maps", 400);
    }
  }

  async getPhoto(
    photoRef: string,
    maxWidth: number = 400
  ): Promise<{ data: Buffer; contentType: string }> {
    try {
      const response = await googleMapsClient.placePhoto({
        params: {
          photoreference: photoRef,
          maxwidth: maxWidth,
          key: env.GOOGLE_MAPS_API_KEY,
        },
        responseType: "arraybuffer",
      });

      const contentType =
        (response.headers as any)?.["content-type"] || "image/jpeg";
      const buffer = Buffer.from(response.data as any);

      return {
        data: buffer,
        contentType,
      };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      console.error("Google Place Photo error:", error?.message || error);
      throw new AppError("Failed to fetch photo from Google Maps", 400);
    }
  }
}

export const placesService = new PlacesService();
