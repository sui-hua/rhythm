import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  JWT_ACCESS_SECRET: z.string(),
  JWT_REFRESH_SECRET: z.string(),
  JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().positive(),
  JWT_REFRESH_EXPIRES_IN: z.coerce.number().int().positive(),
});

export type Env = z.infer<typeof envSchema>;