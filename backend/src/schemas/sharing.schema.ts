import { z } from "zod";
import { SharePermission } from "@prisma/client";

export const createShareSchema = z.object({
  params: z.object({
    tripId: z.string().uuid("Invalid trip ID format"),
  }),
  body: z.object({
    email: z
      .string({ required_error: "Email is required" })
      .email("Invalid email address")
      .toLowerCase()
      .trim(),
    permission: z
      .nativeEnum(SharePermission, {
        errorMap: () => ({ message: "Permission must be VIEW or EDIT" }),
      })
      .optional()
      .default(SharePermission.VIEW),
  }),
});

export type CreateShareInput = z.infer<typeof createShareSchema>["body"];

export const deleteShareSchema = z.object({
  params: z.object({
    tripId: z.string().uuid("Invalid trip ID format"),
    id: z.string().uuid("Invalid share ID format"),
  }),
});

export const listSharesSchema = z.object({
  params: z.object({
    tripId: z.string().uuid("Invalid trip ID format"),
  }),
});

export const listSharedTripsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    sortBy: z.enum(["createdAt", "startDate", "title"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),
    status: z.enum(["DRAFT", "PLANNED", "ACTIVE", "COMPLETED"]).optional(),
    search: z.string().trim().optional(),
  }),
});

export type ListSharedTripsQuery = z.infer<
  typeof listSharedTripsQuerySchema
>["query"];

export const updateTripVisibilitySchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid trip ID format"),
  }),
  body: z.object({
    visibility: z.enum(["PRIVATE", "PUBLIC"], {
      errorMap: () => ({ message: "Visibility must be PRIVATE or PUBLIC" }),
    }),
  }),
});

export type UpdateTripVisibilityInput = z.infer<
  typeof updateTripVisibilitySchema
>["body"];

export const getSharedTripBySlugSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1, "Slug is required"),
  }),
});

export const copySharedTripSchema = z.object({
  params: z.object({
    slug: z.string().trim().min(1, "Slug is required"),
  }),
});

