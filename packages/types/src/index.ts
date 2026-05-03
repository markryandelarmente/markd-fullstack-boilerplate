/**
 * API health payload shape shared by apps.
 */
export type HealthStatus = 'ok' | 'degraded';

export type HealthPayload = {
  status: HealthStatus;
};
