import { z } from "zod";

export const updateUserSchema = z.object({
  body: z.object({
    firstName: z
      .string({
        invalid_type_error: "First name must be a string",
      })
      .trim()
      .min(1, "First name cannot be empty")
      .max(50, "First name cannot exceed 50 characters")
      .optional(),
    lastName: z
      .string({
        invalid_type_error: "Last name must be a string",
      })
      .trim()
      .min(1, "Last name cannot be empty")
      .max(50, "Last name cannot exceed 50 characters")
      .optional(),
    avatarUrl: z
      .union([
        z
          .string()
          .max(7_000_000, "Avatar image is too large")
          .refine(
            (val) => /^https?:\/\//i.test(val) || /^data:image\/(jpeg|png|webp|gif);base64,/i.test(val),
            "avatarUrl must be an http(s) URL or a base64 image data URL"
          ),
        z.literal(""),
        z.null(),
      ])
      .optional()
      .transform((val) => (val === "" ? null : val)),
  }),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>["body"];

export const savePlaceSchema = z.object({
  body: z.object({
    googlePlaceId: z
      .string({
        required_error: "googlePlaceId is required",
        invalid_type_error: "googlePlaceId must be a string",
      })
      .trim()
      .min(1, "googlePlaceId cannot be empty"),
  }),
});

export type SavePlaceInput = z.infer<typeof savePlaceSchema>["body"];

export const deleteSavedPlaceSchema = z.object({
  params: z.object({
    placeId: z.string().trim().min(1, "placeId is required"),
  }),
});

