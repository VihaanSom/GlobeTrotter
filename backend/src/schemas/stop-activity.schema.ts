import { z } from "zod";

const isValidDate = (val: string) => !isNaN(Date.parse(val));
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const activityCategoryEnum = z.enum([
  "SIGHTSEEING",
  "FOOD",
  "ADVENTURE",
  "CULTURE",
  "NIGHTLIFE",
  "SHOPPING",
  "CUSTOM",
]);

export const createStopActivitySchema = z.object({
  body: z
    .object({
      name: z
        .string({
          required_error: "Name is required",
          invalid_type_error: "Name must be a string",
        })
        .trim()
        .min(1, "Name cannot be empty")
        .max(50, "Name cannot exceed 50 characters"),
      category: activityCategoryEnum.default("CUSTOM").optional(),
      googlePlaceId: z.string().nullable().optional(),
      description: z.string().max(1000).nullable().optional(),
      scheduledDate: z
        .string({
          required_error: "Scheduled date is required",
          invalid_type_error: "Scheduled date must be a string",
        })
        .refine(isValidDate, "Invalid scheduled date format"),
      startTime: z
        .string()
        .regex(timeRegex, "Start time must be in HH:mm format (e.g. 09:00)")
        .nullable()
        .optional(),
      endTime: z
        .string()
        .regex(timeRegex, "End time must be in HH:mm format (e.g. 12:00)")
        .nullable()
        .optional(),
      estimatedCost: z
        .number({
          invalid_type_error: "Estimated cost must be a number",
        })
        .min(0, "Estimated cost must be greater than or equal to 0")
        .default(0)
        .optional(),
      notes: z.string().max(1000).nullable().optional(),
    })
    .refine(
      (data) => {
        if (data.startTime && data.endTime) {
          return data.endTime > data.startTime;
        }
        return true;
      },
      {
        message: "End time must be after start time",
        path: ["endTime"],
      }
    ),
});

export const updateStopActivitySchema = z.object({
  body: z
    .object({
      name: z
        .string({
          invalid_type_error: "Name must be a string",
        })
        .trim()
        .min(1, "Name cannot be empty")
        .max(50, "Name cannot exceed 50 characters")
        .optional(),
      category: activityCategoryEnum.optional(),
      googlePlaceId: z.string().nullable().optional(),
      description: z.string().max(1000).nullable().optional(),
      scheduledDate: z
        .string({
          invalid_type_error: "Scheduled date must be a string",
        })
        .refine(isValidDate, "Invalid scheduled date format")
        .optional(),
      startTime: z
        .string()
        .regex(timeRegex, "Start time must be in HH:mm format (e.g. 09:00)")
        .nullable()
        .optional(),
      endTime: z
        .string()
        .regex(timeRegex, "End time must be in HH:mm format (e.g. 12:00)")
        .nullable()
        .optional(),
      estimatedCost: z
        .number({
          invalid_type_error: "Estimated cost must be a number",
        })
        .min(0, "Estimated cost must be greater than or equal to 0")
        .optional(),
      notes: z.string().max(1000).nullable().optional(),
    })
    .refine(
      (data) => {
        if (data.startTime && data.endTime) {
          return data.endTime > data.startTime;
        }
        return true;
      },
      {
        message: "End time must be after start time",
        path: ["endTime"],
      }
    ),
});

export type CreateStopActivityInput = z.infer<
  typeof createStopActivitySchema
>["body"];
export type UpdateStopActivityInput = z.infer<
  typeof updateStopActivitySchema
>["body"];
