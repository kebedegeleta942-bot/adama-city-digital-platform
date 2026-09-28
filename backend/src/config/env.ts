import "dotenv/config";
import { z } from "zod";
import type { StringValue } from "ms";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  FRONTEND_URL: z
    .string()
    .url()
    .default("http://localhost:5173"),

  DATABASE_URL: z.string().min(1),

  SEED_ADMIN_PASSWORD: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(32),

  JWT_REFRESH_SECRET: z.string().min(32),

  JWT_ACCESS_EXPIRES_IN: z
    .custom<StringValue>((value) => typeof value === "string")
    .default("15m"),

  JWT_REFRESH_EXPIRES_IN: z
    .custom<StringValue>((value) => typeof value === "string")
    .default("7d"),
});

export const env = envSchema.parse(process.env);