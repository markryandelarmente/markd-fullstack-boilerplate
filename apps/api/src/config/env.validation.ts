import { z } from 'zod';

export const apiEnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL must be set'),
  BETTER_AUTH_SECRET: z.string().min(1, 'BETTER_AUTH_SECRET must be set'),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:4000'),
  RESEND_API_KEY: z.string().trim().min(1, 'RESEND_API_KEY must be set'),
  MAIL_FROM_EMAIL: z.string().trim().email('MAIL_FROM_EMAIL must be a valid email'),
  MAIL_FROM_NAME: z.preprocess(
    (val) => (val === '' || val === undefined ? undefined : val),
    z.string().trim().min(1).optional(),
  ),
});

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(config: Record<string, unknown>): ApiEnv {
  return apiEnvSchema.parse(config);
}

export function splitOrigins(origins: string): string[] {
  return origins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
