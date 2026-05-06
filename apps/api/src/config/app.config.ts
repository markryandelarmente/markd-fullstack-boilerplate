import { registerAs } from '@nestjs/config';

import { splitOrigins, validateApiEnv } from './env.validation';

export const appConfig = registerAs('api', () => {
  const env = validateApiEnv(process.env);

  return {
    port: env.PORT,
    corsOrigins: splitOrigins(env.CORS_ORIGIN),
    databaseUrl: env.DATABASE_URL,
    auth: {
      secret: env.BETTER_AUTH_SECRET,
      baseUrl: env.BETTER_AUTH_URL,
      trustedOrigins: splitOrigins(env.CORS_ORIGIN),
    },
  };
});
