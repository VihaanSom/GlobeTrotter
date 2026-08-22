import { placesService } from "./places.service";
import { prisma } from "../lib/prisma";
import { googleMapsClient } from "../lib/google-maps";
import { AppError } from "../middleware/error-handler.middleware";

jest.mock("../lib/prisma", () => ({
  prisma: {
    place: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
  },
}));

jest.mock("../lib/google-maps", () => ({
  googleMapsClient: {
    placeDetails: jest.fn(),
  },
}));

describe("PlacesService - getOrFetchPlaceByGoogleId", () => {
  const mockPlace = {
    id: "223e4567-e89b-12d3-a456-426614174001",
    googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
    name: "Jaipur",
    formattedAddress: "Jaipur, Rajasthan, India",
    city: "Jaipur",
    country: "India",
    latitude: 26.9124,
    longitude: 75.7873,
    photoRef: "AUacShi_test",
    types: ["locality", "political"],
    rating: 4.3,
    priceLevel: null,
    cachedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return cached place if it exists in DB", async () => {
    (prisma.place.findUnique as jest.Mock).mockResolvedValue(mockPlace);

    const result = await placesService.getOrFetchPlaceByGoogleId(
      mockPlace.googlePlaceId
    );

    expect(result).toEqual(mockPlace);
    expect(prisma.place.findUnique).toHaveBeenCalledWith({
      where: { googlePlaceId: mockPlace.googlePlaceId },
    });
    expect(googleMapsClient.placeDetails).not.toHaveBeenCalled();
  });

  it("should fetch from Google Maps API and cache if not in DB", async () => {
    (prisma.place.findUnique as jest.Mock).mockResolvedValue(null);
    (googleMapsClient.placeDetails as jest.Mock).mockResolvedValue({
      data: {
        result: {
          name: "Jaipur",
          formatted_address: "Jaipur, Rajasthan, India",
          geometry: {
            location: {
              lat: 26.9124,
              lng: 75.7873,
            },
          },
          photos: [{ photo_reference: "AUacShi_test" }],
          types: ["locality", "political"],
          rating: 4.3,
          address_components: [
            { long_name: "Jaipur", types: ["locality"] },
            { long_name: "India", types: ["country"] },
          ],
        },
      },
    });
    (prisma.place.upsert as jest.Mock).mockResolvedValue(mockPlace);

    const result = await placesService.getOrFetchPlaceByGoogleId(
      mockPlace.googlePlaceId
    );

    expect(result).toEqual(mockPlace);
    expect(googleMapsClient.placeDetails).toHaveBeenCalled();
    expect(prisma.place.upsert).toHaveBeenCalledWith({
      where: { googlePlaceId: mockPlace.googlePlaceId },
      update: expect.objectContaining({
        name: "Jaipur",
        city: "Jaipur",
        country: "India",
        latitude: 26.9124,
        longitude: 75.7873,
      }),
      create: expect.objectContaining({
        googlePlaceId: mockPlace.googlePlaceId,
        name: "Jaipur",
        city: "Jaipur",
        country: "India",
        latitude: 26.9124,
        longitude: 75.7873,
      }),
    });
  });

  it("should throw AppError if Google Maps returns no result", async () => {
    (prisma.place.findUnique as jest.Mock).mockResolvedValue(null);
    (googleMapsClient.placeDetails as jest.Mock).mockResolvedValue({
      data: { result: null },
    });

    await expect(
      placesService.getOrFetchPlaceByGoogleId("invalid_place_id")
    ).rejects.toThrow(AppError);
  });
});
