import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email address")
    .transform((value) => value.toLowerCase().trim()),

  password: z
    .string()
    .min(1, "Password is required"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .min(1, "Refresh token is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type RefreshTokenInput = z.infer<
  typeof refreshTokenSchema
>;
export const registerSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email address")
    .transform((value) => value.toLowerCase().trim()),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),

  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(100)
    .trim(),

  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(100)
    .trim(),

  phone: z
    .string()
    .max(30)
    .trim()
    .optional(),

  nationalId: z
    .string()
    .max(100)
    .trim()
    .optional(),

  address: z
    .string()
    .max(500)
    .trim()
    .optional(),

  kebeleId: z
    .string()
    .uuid("Invalid kebele ID")
    .optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;