import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  Roles,
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';

import { AllowAnonymous } from '../auth/allow-anonymous.decorator';
import { ValidateBodyDto } from './dto/validate-body.dto';
import { SampleService } from './sample.service';

/**
 * Sample routes demonstrating auth enforcement.
 *
 * POST /sample/validate — public validation route using Zod dto shape
 * GET /sample/protected — any authenticated session (AuthGuard global, no @AllowAnonymous)
 * GET /sample/admin     — admin role only (@Roles(['admin']) → 403 for user, 200 for admin)
 */
@Controller('sample')
export class SampleController {
  constructor(private readonly sampleService: SampleService) {}

  @AllowAnonymous()
  @Post('validate')
  @HttpCode(200)
  validate(@Body() body: ValidateBodyDto): { ok: true; name: string } {
    return this.sampleService.validateName(body.name);
  }

  @Get('protected')
  getProtected(@Session() session: UserSession): { message: string; email: string } {
    return this.sampleService.getProtectedSession(session);
  }

  @Roles(['admin'])
  @Get('admin')
  getAdmin(@Session() session: UserSession): { message: string; email: string } {
    return this.sampleService.getAdminSession(session);
  }
}
