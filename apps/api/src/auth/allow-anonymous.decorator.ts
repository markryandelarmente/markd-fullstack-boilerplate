import { SetMetadata } from '@nestjs/common';

/**
 * Marks routes/controllers as public for `@thallesp/nestjs-better-auth` `AuthGuard`.
 * Metadata key must stay in sync with `AllowAnonymous` from that package (`PUBLIC`).
 */
export const AllowAnonymous = (): ReturnType<typeof SetMetadata> =>
  SetMetadata('PUBLIC', true);
