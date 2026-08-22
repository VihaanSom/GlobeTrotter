import { z } from "zod";

const isValidDate = (val: string) => !isNaN(Date.parse(val));

export const createTripSchema = z.object({
  body: z
    .object({
      title: z
        .string({
          required_error: "Title is required",
          invalid_type_error: "Title must be a string",
        })
        .trim()
        .min(1, "Title cannot be empty")
        .max(50, "Title cannot exceed 50 characters"),
      description: z.string().max(1000).nullable().optional(),
      startDate: z
        .string({
          required_error: "Start date is required",
          invalid_type_error: "Start date must be a string",
        })
        .refine(isValidDate, "Invalid start date format"),
      endDate: z
        .string({
          required_error: "End date is required",
          invalid_type_error: "End date must be a string",
        })
        .refine(isValidDate, "Invalid end date format"),
      totalBudget: z
        .number({
          invalid_type_error: "Total budget must be a number",
        })
        .min(0, "Total budget must be greater than or equal to 0")
        .nullable()
        .optional(),
      currency: z
        .string({
          invalid_type_error: "Currency must be a string",
        })
        .max(3, "Currency code must be at most 3 characters")
        .default("INR")
        .optional(),
      coverImageUrl: z
        .union([
          z.string().url("Invalid cover image URL").max(500),
          z.literal(""),
          z.null(),
        ])
        .optional()
        .transform((val) => (val === "" ? null : val)),
    })
    .refine(
      (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
      {
        message: "End date must be on or after start date",
        path: ["endDate"],
      }
    ),
});

export const updateTripSchema = z.object({
  body: z
    .object({
      title: z
        .string({
          invalid_type_error: "Title must be a string",
        })
        .trim()
        .min(1, "Title cannot be empty")
        .max(50, "Title cannot exceed 50 characters")
        .optional(),
      description: z.string().max(1000).nullable().optional(),
      startDate: z
        .string({
          invalid_type_error: "Start date must be a string",
        })
        .refine(isValidDate, "Invalid start date format")
        .optional(),
      endDate: z
        .string({
          invalid_type_error: "End date must be a string",
        })
        .refine(isValidDate, "Invalid end date format")
        .optional(),
      totalBudget: z
        .number({
          invalid_type_error: "Total budget must be a number",
        })
        .min(0, "Total budget must be greater than or equal to 0")
        .nullable()
        .optional(),
      currency: z
        .string({
          invalid_type_error: "Currency must be a string",
        })
        .max(3, "Currency code must be at most 3 characters")
        .optional(),
      coverImageUrl: z
        .union([
          z.string().url("Invalid cover image URL").max(500),
          z.literal(""),
          z.null(),
        ])
        .optional()
        .transform((val) => (val === "" ? null : val)),
    })
    .refine(
      (data) => {
        if (data.startDate && data.endDate) {
          return (
            new Date(data.endDate).getTime() >= new Date(data.startDate).getTime()
          );
        }
        return true;
      },
      {
        message: "End date must be on or after start date",
        path: ["endDate"],
      }
    ),
});

export const listTripsQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .pipe(z.number().min(1)),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10))
      .pipe(z.number().min(1).max(50)),
    status: z
      .enum(["DRAFT", "PLANNED", "ACTIVE", "COMPLETED"], {
        invalid_type_error: "Invalid status filter",
      })
      .optional(),
    search: z.string().optional(),
    sortBy: z
      .enum(["createdAt", "startDate", "title"], {
        invalid_type_error: "Invalid sortBy field",
      })
      .default("createdAt")
      .optional(),
    sortOrder: z
      .enum(["asc", "desc"], {
        invalid_type_error: "Invalid sortOrder value",
      })
      .default("desc")
      .optional(),
  }),
});

export const tripIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Trip ID is required"),
  }),
});

export const updateTripStatusSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1, "Trip ID is required"),
  }),
  body: z.object({
    status: z.enum(["DRAFT", "PLANNED", "ACTIVE", "COMPLETED"], {
      errorMap: () => ({
        message: "Status must be DRAFT, PLANNED, ACTIVE, or COMPLETED",
      }),
    }),
  }),
});


export type CreateTripInput = z.infer<typeof createTripSchema>["body"];
export type UpdateTripInput = z.infer<typeof updateTripSchema>["body"];
export type UpdateTripStatusInput = z.infer<typeof updateTripStatusSchema>["body"];
export type ListTripsQuery = z.infer<typeof listTripsQuerySchema>["query"];

