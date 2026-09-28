import { z } from "zod";
import { UserRole } from "@prisma/client";

export const createUserSchema = z.object({
  email: z
    .string()
    .email("Please provide a valid email address")
    .transform((value) => value.toLowerCase().trim()),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters long"),

  firstName: z
    .string()
    .min(2, "First name is required")
    .max(100),

  lastName: z
    .string()
    .min(2, "Last name is required")
    .max(100),

  phone: z
    .string()
    .max(30)
    .optional(),

  role: z.nativeEnum(UserRole),

  departmentId: z
    .string()
    .uuid()
    .optional(),
});

export const updateUserSchema = z.object({
  firstName: z
    .string()
    .min(2)
    .max(100)
    .optional(),

  lastName: z
    .string()
    .min(2)
    .max(100)
    .optional(),

  phone: z
    .string()
    .max(30)
    .nullable()
    .optional(),

  role: z
    .nativeEnum(UserRole)
    .optional(),

  departmentId: z
    .string()
    .uuid()
    .nullable()
    .optional(),
});

export const userStatusSchema = z.object({
  isActive: z.boolean(),
});