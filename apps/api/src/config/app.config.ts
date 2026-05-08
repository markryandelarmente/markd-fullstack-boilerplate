import { registerAs } from '@nestjs/config';

import { splitOrigins, validateApiEnv } from './env.validation';

function buildResendFrom(email: string, name?: string): string {
  const display = name?.trim();
  if (display) {
    return `${display} <${email}>`;
  }
  return email;
}

export const appConfig = registerAs('api', () => {
  const env = validateApiEnv(process.env);

  return {
    port: env.PORT,
    corsOrigins: splitOrigins(env.CORS_ORIGIN),
    databaseUrl: env.DATABASE_URL,
    redisUrl: env.REDIS_URL,
    trustProxy: env.TRUST_PROXY,
    rateLimit: {
      max: env.RATE_LIMIT_MAX,
      ttlMs: env.RATE_LIMIT_TTL_MS,
    },
    auth: {
      secret: env.BETTER_AUTH_SECRET,
      baseUrl: env.BETTER_AUTH_URL,
      trustedOrigins: splitOrigins(env.CORS_ORIGIN),
    },
    mail: {
      resendApiKey: env.RESEND_API_KEY,
      fromEmail: env.MAIL_FROM_EMAIL,
      fromName: env.MAIL_FROM_NAME,
      from: buildResendFrom(env.MAIL_FROM_EMAIL, env.MAIL_FROM_NAME),
    },
  };
});
