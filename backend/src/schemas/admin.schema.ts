import { z } from "zod";

export const listUsersQuerySchema = z.object({
  query: z.object({
    page: z
      .string()
      .regex(/^\d+$/, "Page must be a positive integer")
      .transform(Number)
      .refine((n) => n > 0, "Page must be greater than 0")
      .default("1")
      .optional(),
    limit: z
      .string()
      .regex(/^\d+$/, "Limit must be a positive integer")
      .transform(Number)
      .refine((n) => n > 0 && n <= 100, "Limit must be between 1 and 100")
      .default("20")
      .optional(),
    search: z.string().trim().optional(),
  }),
});

export const updateUserRoleSchema = z.object({
  params: z.object({
    id: z.string().trim().min(1, "User ID is required"),
  }),
  body: z.object({
    role: z.enum(["USER", "ADMIN"], {
      errorMap: () => ({
        message: "Role must be USER or ADMIN",
      }),
    }),
  }),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>["query"];
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>["body"];
