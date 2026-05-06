import { SetMetadata } from '@nestjs/common';

/**
 * Local wrapper for the Better Auth public-route metadata key.
 *
 * Keeping this decorator local avoids Jest ESM parsing issues in unit tests while
 * staying aligned with `@thallesp/nestjs-better-auth`.
 */
export const AllowAnonymous = (): ReturnType<typeof SetMetadata> =>
  SetMetadata('PUBLIC', true);
