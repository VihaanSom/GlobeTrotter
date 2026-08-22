import { z } from "zod";

export const autocompleteQuerySchema = z.object({
  query: z.object({
    input: z
      .string({
        required_error: "Search input is required",
        invalid_type_error: "Search input must be a string",
      })
      .trim()
      .min(2, "Search input must be at least 2 characters"),
    types: z.string().optional(),
  }),
});

export const getPlaceByGoogleIdSchema = z.object({
  params: z.object({
    googlePlaceId: z
      .string({
        required_error: "Google Place ID is required",
        invalid_type_error: "Google Place ID must be a string",
      })
      .min(1, "Google Place ID cannot be empty"),
  }),
});

export const nearbyPlacesQuerySchema = z.object({
  query: z.object({
    placeId: z
      .string({
        required_error: "placeId query parameter is required",
        invalid_type_error: "placeId must be a string",
      })
      .min(1, "placeId cannot be empty"),
    type: z.string().optional(),
    radius: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 5000))
      .pipe(
        z
          .number()
          .min(1, "Radius must be at least 1 meter")
          .max(50000, "Radius cannot exceed 50,000 meters")
      ),
  }),
});

export const photoQuerySchema = z.object({
  query: z.object({
    photoRef: z
      .string({
        required_error: "photoRef query parameter is required",
        invalid_type_error: "photoRef must be a string",
      })
      .min(1, "photoRef cannot be empty"),
    maxWidth: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 400))
      .pipe(
        z
          .number()
          .min(1, "maxWidth must be at least 1 pixel")
          .max(1600, "maxWidth cannot exceed 1600 pixels")
      ),
  }),
});

export type AutocompleteQuery = z.infer<typeof autocompleteQuerySchema>["query"];
export type NearbyPlacesQuery = z.infer<typeof nearbyPlacesQuerySchema>["query"];
export type PhotoQuery = z.infer<typeof photoQuerySchema>["query"];

export const textSearchQuerySchema = z.object({
  query: z.object({
    q: z
      .string({
        required_error: "Search query 'q' is required",
        invalid_type_error: "Search query must be a string",
      })
      .trim()
      .min(2, "Search query must be at least 2 characters"),
  }),
});

export type TextSearchQuery = z.infer<typeof textSearchQuerySchema>["query"];
