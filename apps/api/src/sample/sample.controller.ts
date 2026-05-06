import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Roles, Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { AllowAnonymous } from '../auth/allow-anonymous.decorator';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

const ValidateBodySchema = z.object({
  name: z.string().min(1),
});

class ValidateBodyDto extends createZodDto(ValidateBodySchema) {}

/**
 * Sample routes demonstrating auth enforcement.
 *
 * POST /sample/validate — public validation route using Zod dto shape
 * GET /sample/protected — any authenticated session (AuthGuard global, no @AllowAnonymous)
 * GET /sample/admin     — admin role only (@Roles(['admin']) → 403 for user, 200 for admin)
 */
@Controller('sample')
export class SampleController {
  @AllowAnonymous()
  @Post('validate')
  @HttpCode(200)
  validate(@Body() body: ValidateBodyDto): { ok: true; name: string } {
    return { ok: true, name: body.name };
  }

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
