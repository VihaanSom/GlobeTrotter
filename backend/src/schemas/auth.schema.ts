import { z } from "zod";

export const signupSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters long"),
    firstName: z.string().min(1, "First name is required").max(100),
    lastName: z.string().min(1, "Last name is required").max(100),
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

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must be at least 8 characters long"),
  }),
});

export type SignupInput = z.infer<typeof signupSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
export type RefreshInput = z.infer<typeof refreshSchema>["body"];
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>["body"];
