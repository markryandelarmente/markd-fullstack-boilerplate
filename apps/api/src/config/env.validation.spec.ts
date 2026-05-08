import { ZodError } from 'zod';

import { validateApiEnv } from './env.validation';

const validEnv = {
  PORT: '4000',
  CORS_ORIGIN: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:55432/starter?schema=public',
  BETTER_AUTH_SECRET: '01234567890123456789012345678901',
  BETTER_AUTH_URL: 'http://localhost:4000',
  RESEND_API_KEY: 're_ci_placeholder_not_a_real_key',
  MAIL_FROM_EMAIL: 'onboarding@resend.dev',
  REDIS_URL: 'redis://127.0.0.1:6379',
};

const fullValidEnv = {
  ...validEnv,
  RATE_LIMIT_MAX: '100',
  RATE_LIMIT_TTL_MS: '60000',
  TRUST_PROXY: '0',
};

describe('validateApiEnv', () => {
  it('parses when all required keys including mail are present', () => {
    expect(() => validateApiEnv(validEnv)).not.toThrow();
    const parsed = validateApiEnv(validEnv);
    expect(parsed.RESEND_API_KEY).toBe(validEnv.RESEND_API_KEY);
    expect(parsed.MAIL_FROM_EMAIL).toBe(validEnv.MAIL_FROM_EMAIL);
    expect(parsed.RATE_LIMIT_MAX).toBe(100);
    expect(parsed.RATE_LIMIT_TTL_MS).toBe(60_000);
    expect(parsed.TRUST_PROXY).toBe(false);
  });

  it('throws when RESEND_API_KEY is missing', () => {
    const { RESEND_API_KEY: _drop, ...rest } = validEnv;
    void _drop;
    expect(() => validateApiEnv(rest)).toThrow(ZodError);
  });

  it('throws when RESEND_API_KEY is empty or whitespace-only', () => {
    expect(() => validateApiEnv({ ...validEnv, RESEND_API_KEY: '' })).toThrow(ZodError);
    expect(() => validateApiEnv({ ...validEnv, RESEND_API_KEY: '   ' })).toThrow(ZodError);
  });

  it('throws when MAIL_FROM_EMAIL is missing', () => {
    const { MAIL_FROM_EMAIL: _drop, ...rest } = validEnv;
    void _drop;
    expect(() => validateApiEnv(rest)).toThrow(ZodError);
  });

  it('throws when MAIL_FROM_EMAIL is empty or not a valid email', () => {
    expect(() => validateApiEnv({ ...validEnv, MAIL_FROM_EMAIL: '' })).toThrow(ZodError);
    expect(() => validateApiEnv({ ...validEnv, MAIL_FROM_EMAIL: 'not-an-email' })).toThrow(ZodError);
  });

  it('accepts optional MAIL_FROM_NAME and treats empty string as unset', () => {
    const withName = validateApiEnv({ ...validEnv, MAIL_FROM_NAME: 'Starter' });
    expect(withName.MAIL_FROM_NAME).toBe('Starter');

    const emptyName = validateApiEnv({ ...validEnv, MAIL_FROM_NAME: '' });
    expect(emptyName.MAIL_FROM_NAME).toBeUndefined();
  });

  it('throws when REDIS_URL is missing', () => {
    const { REDIS_URL: _drop, ...rest } = fullValidEnv;
    void _drop;
    expect(() => validateApiEnv(rest)).toThrow(ZodError);
  });

  it('throws when REDIS_URL is empty or whitespace-only', () => {
    expect(() => validateApiEnv({ ...fullValidEnv, REDIS_URL: '' })).toThrow(ZodError);
    expect(() => validateApiEnv({ ...fullValidEnv, REDIS_URL: '   ' })).toThrow(ZodError);
  });

  it('parses rate limit and trust proxy fields with defaults', () => {
    const parsed = validateApiEnv(fullValidEnv);
    expect(parsed.REDIS_URL).toBe(fullValidEnv.REDIS_URL);
    expect(parsed.RATE_LIMIT_MAX).toBe(100);
    expect(parsed.RATE_LIMIT_TTL_MS).toBe(60_000);
    expect(parsed.TRUST_PROXY).toBe(false);
  });

  it('coerces TRUST_PROXY true for "1" and "true" (case-insensitive)', () => {
    expect(validateApiEnv({ ...fullValidEnv, TRUST_PROXY: '1' }).TRUST_PROXY).toBe(true);
    expect(validateApiEnv({ ...fullValidEnv, TRUST_PROXY: 'true' }).TRUST_PROXY).toBe(true);
    expect(validateApiEnv({ ...fullValidEnv, TRUST_PROXY: 'TRUE' }).TRUST_PROXY).toBe(true);
  });
});
