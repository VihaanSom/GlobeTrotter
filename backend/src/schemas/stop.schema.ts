import { z } from "zod";

const isValidDate = (val: string) => !isNaN(Date.parse(val));

export const createStopSchema = z.object({
  body: z
    .object({
      googlePlaceId: z
        .string({
          required_error: "Google Place ID is required",
          invalid_type_error: "Google Place ID must be a string",
        })
        .min(1, "Google Place ID cannot be empty"),
      arrivalDate: z
        .string({
          required_error: "Arrival date is required",
          invalid_type_error: "Arrival date must be a string",
        })
        .refine(isValidDate, "Invalid arrival date format"),
      departureDate: z
        .string({
          required_error: "Departure date is required",
          invalid_type_error: "Departure date must be a string",
        })
        .refine(isValidDate, "Invalid departure date format"),
      budget: z
        .number({ invalid_type_error: "Budget must be a number" })
        .min(0, "Budget cannot be negative")
        .nullable()
        .optional(),
      notes: z.string().max(1000).nullable().optional(),
    })
    .refine(
      (data) =>
        new Date(data.departureDate).getTime() >=
        new Date(data.arrivalDate).getTime(),
      {
        message: "Departure date must be on or after arrival date",
        path: ["departureDate"],
      }
    ),
});

export const updateStopSchema = z.object({
  body: z
    .object({
      arrivalDate: z
        .string({
          invalid_type_error: "Arrival date must be a string",
        })
        .refine(isValidDate, "Invalid arrival date format")
        .optional(),
      departureDate: z
        .string({
          invalid_type_error: "Departure date must be a string",
        })
        .refine(isValidDate, "Invalid departure date format")
        .optional(),
      budget: z
        .number({ invalid_type_error: "Budget must be a number" })
        .min(0, "Budget cannot be negative")
        .nullable()
        .optional(),
      notes: z.string().max(1000).nullable().optional(),
    })
    .refine(
      (data) => {
        if (data.arrivalDate && data.departureDate) {
          return (
            new Date(data.departureDate).getTime() >=
            new Date(data.arrivalDate).getTime()
          );
        }
        return true;
      },
      {
        message: "Departure date must be on or after arrival date",
        path: ["departureDate"],
      }
    ),
});

export const reorderStopsSchema = z.object({
  body: z.object({
    orderedIds: z
      .array(z.string().min(1, "Invalid stop ID in orderedIds"), {
        required_error: "orderedIds array is required",
        invalid_type_error: "orderedIds must be an array of string IDs",
      })
      .min(1, "orderedIds cannot be empty"),
  }),
});

export type CreateStopInput = z.infer<typeof createStopSchema>["body"];
export type UpdateStopInput = z.infer<typeof updateStopSchema>["body"];
export type ReorderStopsInput = z.infer<typeof reorderStopsSchema>["body"];
