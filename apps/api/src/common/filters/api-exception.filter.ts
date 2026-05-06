import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

type ErrorEnvelope = {
  statusCode: number;
  path: string;
  timestamp: string;
  error: unknown;
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();

    const baseEnvelope = {
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json({
        ...baseEnvelope,
        statusCode: exception.getStatus(),
        error: exception.getResponse(),
      } satisfies ErrorEnvelope);
      return;
    }

    this.logger.error(
      `Unhandled exception for ${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      ...baseEnvelope,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal server error',
    } satisfies ErrorEnvelope);
  }
}
