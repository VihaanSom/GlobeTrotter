import request from "supertest";
import app from "../index";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { googleMapsClient } from "../lib/google-maps";

// Mock prisma
jest.mock("../lib/prisma", () => ({
  prisma: {
    $queryRaw: jest.fn(),
    place: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
  },
}));

// Mock googleMapsClient
jest.mock("../lib/google-maps", () => ({
  googleMapsClient: {
    placeAutocomplete: jest.fn(),
    placeDetails: jest.fn(),
    placesNearby: jest.fn(),
    placePhoto: jest.fn(),
  },
}));

describe("Places Endpoints (Task A3)", () => {
  const validToken = signAccessToken({
    id: "123e4567-e89b-12d3-a456-426614174000",
    email: "user@example.com",
    role: "USER",
  });

  const mockCachedPlace = {
    id: "place-uuid-001",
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

  describe("GET /api/places/autocomplete", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/places/autocomplete?input=Jaipur");

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it("should return 400 when input is missing or less than 2 chars", async () => {
      const res = await request(app)
        .get("/api/places/autocomplete?input=J")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 200 with suggestions from Google Maps API", async () => {
      (googleMapsClient.placeAutocomplete as jest.Mock).mockResolvedValue({
        data: {
          predictions: [
            {
              place_id: "ChIJm7MbBH_vDDkR0F_X_wV4x",
              description: "Jaipur, Rajasthan, India",
              structured_formatting: {
                main_text: "Jaipur",
                secondary_text: "Rajasthan, India",
              },
            },
          ],
        },
      });

      const res = await request(app)
        .get("/api/places/autocomplete?input=Jaipur&types=(cities)")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([
        {
          googlePlaceId: "ChIJm7MbBH_vDDkR0F_X_wV4x",
          description: "Jaipur, Rajasthan, India",
          mainText: "Jaipur",
          secondaryText: "Rajasthan, India",
        },
      ]);
      expect(googleMapsClient.placeAutocomplete).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            input: "Jaipur",
            types: "(cities)",
          }),
        })
      );
    });

    it("should return 400 if Google Maps API throws an error", async () => {
      (googleMapsClient.placeAutocomplete as jest.Mock).mockRejectedValue(
        new Error("API network error")
      );

      const res = await request(app)
        .get("/api/places/autocomplete?input=Jaipur")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Failed to fetch autocomplete suggestions");
    });
  });

  describe("GET /api/places/:googlePlaceId", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/places/ChIJm7MbBH_vDDkR0F_X_wV4x");
      expect(res.status).toBe(401);
    });

    it("should return 200 with cached place if found in DB without calling Google", async () => {
      (prisma.place.findUnique as jest.Mock).mockResolvedValue(mockCachedPlace);

      const res = await request(app)
        .get("/api/places/ChIJm7MbBH_vDDkR0F_X_wV4x")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(mockCachedPlace.id);
      expect(res.body.data.name).toBe("Jaipur");
      expect(googleMapsClient.placeDetails).not.toHaveBeenCalled();
    });

    it("should fetch from Google and cache in DB on cache miss", async () => {
      (prisma.place.findUnique as jest.Mock).mockResolvedValue(null);
      (googleMapsClient.placeDetails as jest.Mock).mockResolvedValue({
        data: {
          result: {
            name: "Amber Fort",
            formatted_address: "Devisinghpura, Amer, Jaipur, Rajasthan 302001",
            geometry: {
              location: {
                lat: 26.9855,
                lng: 75.8513,
              },
            },
            photos: [{ photo_reference: "amber_photo_ref" }],
            types: ["tourist_attraction", "point_of_interest"],
            rating: 4.6,
            price_level: 2,
            address_components: [
              { long_name: "Jaipur", types: ["locality"] },
              { long_name: "India", types: ["country"] },
            ],
          },
        },
      });

      const upsertedPlace = {
        id: "place-uuid-002",
        googlePlaceId: "ChIJLbZ_test",
        name: "Amber Fort",
        formattedAddress: "Devisinghpura, Amer, Jaipur, Rajasthan 302001",
        city: "Jaipur",
        country: "India",
        latitude: 26.9855,
        longitude: 75.8513,
        photoRef: "amber_photo_ref",
        types: ["tourist_attraction", "point_of_interest"],
        rating: 4.6,
        priceLevel: 2,
        cachedAt: new Date(),
      };
      (prisma.place.upsert as jest.Mock).mockResolvedValue(upsertedPlace);

      const res = await request(app)
        .get("/api/places/ChIJLbZ_test")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe("Amber Fort");
      expect(prisma.place.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { googlePlaceId: "ChIJLbZ_test" },
        })
      );
    });

    it("should return 404 when place details not found on Google", async () => {
      (prisma.place.findUnique as jest.Mock).mockResolvedValue(null);
      (googleMapsClient.placeDetails as jest.Mock).mockResolvedValue({
        data: { result: null },
      });

      const res = await request(app)
        .get("/api/places/invalid_google_id")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain("Place details not found");
    });
  });

  describe("GET /api/places/nearby", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/places/nearby?placeId=place-uuid-001");
      expect(res.status).toBe(401);
    });

    it("should return 400 when placeId query param is missing", async () => {
      const res = await request(app)
        .get("/api/places/nearby")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe("Validation Error");
    });

    it("should return 404 when base place is not found in database", async () => {
      (prisma.place.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .get("/api/places/nearby?placeId=non-existent-place")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toBe("Place not found");
    });

    it("should return 200 with nearby places and upsert them into cache", async () => {
      (prisma.place.findUnique as jest.Mock).mockResolvedValue(mockCachedPlace);
      (googleMapsClient.placesNearby as jest.Mock).mockResolvedValue({
        data: {
          results: [
            {
              place_id: "ChIJ_nearby_1",
              name: "Hawa Mahal",
              vicinity: "Hawa Mahal Rd, Badi Choupad, Jaipur",
              geometry: {
                location: { lat: 26.9239, lng: 75.8267 },
              },
              photos: [{ photo_reference: "hawa_photo" }],
              types: ["tourist_attraction", "point_of_interest"],
              rating: 4.5,
              price_level: 1,
            },
          ],
        },
      });

      const upsertedNearby = {
        id: "place-uuid-003",
        googlePlaceId: "ChIJ_nearby_1",
        name: "Hawa Mahal",
        formattedAddress: "Hawa Mahal Rd, Badi Choupad, Jaipur",
        latitude: 26.9239,
        longitude: 75.8267,
        photoRef: "hawa_photo",
        types: ["tourist_attraction", "point_of_interest"],
        rating: 4.5,
        priceLevel: 1,
      };
      (prisma.place.upsert as jest.Mock).mockResolvedValue(upsertedNearby);

      const res = await request(app)
        .get("/api/places/nearby?placeId=place-uuid-001&type=tourist_attraction&radius=10000")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe("Hawa Mahal");
      expect(googleMapsClient.placesNearby).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            location: {
              lat: mockCachedPlace.latitude,
              lng: mockCachedPlace.longitude,
            },
            radius: 10000,
            type: "tourist_attraction",
          }),
        })
      );
    });

    it("should return 400 if radius exceeds maximum allowed", async () => {
      const res = await request(app)
        .get("/api/places/nearby?placeId=place-uuid-001&radius=999999")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/places/photo", () => {
    it("should return 401 when no token is provided", async () => {
      const res = await request(app).get("/api/places/photo?photoRef=some_photo_ref");
      expect(res.status).toBe(401);
    });

    it("should return 400 when photoRef is missing", async () => {
      const res = await request(app)
        .get("/api/places/photo")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it("should return 200 with image binary when valid photoRef is provided", async () => {
      const mockImageBuffer = Buffer.from("fake-jpeg-binary-image-data");

      (googleMapsClient.placePhoto as jest.Mock).mockResolvedValue({
        data: mockImageBuffer,
        headers: {
          "content-type": "image/jpeg",
        },
      });

      const res = await request(app)
        .get("/api/places/photo?photoRef=valid_photo_ref&maxWidth=800")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.headers["content-type"]).toContain("image/jpeg");
      expect(res.body).toEqual(mockImageBuffer);
      expect(googleMapsClient.placePhoto).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            photoreference: "valid_photo_ref",
            maxwidth: 800,
          }),
          responseType: "arraybuffer",
        })
      );
    });

    it("should return 400 if Google photo API fails", async () => {
      (googleMapsClient.placePhoto as jest.Mock).mockRejectedValue(
        new Error("Photo not available")
      );

      const res = await request(app)
        .get("/api/places/photo?photoRef=bad_photo_ref")
        .set("Authorization", `Bearer ${validToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain("Failed to fetch photo");
    });
  });
});
