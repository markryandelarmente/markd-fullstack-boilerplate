import { Controller, Get } from '@nestjs/common';
import { Roles, Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';

/**
 * Sample routes demonstrating auth enforcement.
 *
 * GET /sample/protected — any authenticated session (AuthGuard global, no @AllowAnonymous)
 * GET /sample/admin     — admin role only (@Roles(['admin']) → 403 for user, 200 for admin)
 *
 * Health and demo routes stay public via @AllowAnonymous on their controllers.
 */
@Controller('sample')
export class SampleController {
  @Get('protected')
  getProtected(
    @Session() session: UserSession,
  ): { message: string; email: string } {
    return {
      message: 'Authenticated access granted.',
      email: session.user.email,
    };
  }

  @Roles(['admin'])
  @Get('admin')
  getAdmin(@Session() session: UserSession): { message: string; email: string } {
    return {
      message: 'Admin access granted.',
      email: session.user.email,
    };
  }
}
