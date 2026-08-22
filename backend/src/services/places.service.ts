import { prisma } from "../lib/prisma";
import { env } from "../config/env";
import { googleMapsClient } from "../lib/google-maps";
import { AppError } from "../middleware/error-handler.middleware";

export class PlacesService {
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
}

export const placesService = new PlacesService();
