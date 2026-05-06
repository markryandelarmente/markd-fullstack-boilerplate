import { Injectable } from '@nestjs/common';
import type { UserSession } from '@thallesp/nestjs-better-auth';

@Injectable()
export class SampleService {
  validateName(name: string): { ok: true; name: string } {
    return { ok: true, name };
  }

  getProtectedSession(session: UserSession): { message: string; email: string } {
    return {
      message: 'Authenticated access granted.',
      email: session.user.email,
    };
  }

  getAdminSession(session: UserSession): { message: string; email: string } {
    return {
      message: 'Admin access granted.',
      email: session.user.email,
    };
  }
}
