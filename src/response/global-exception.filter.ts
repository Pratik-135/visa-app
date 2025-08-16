import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorDetails: any = {};

    // Handle different types of exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message;
      errorDetails = exception.getResponse();
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          status = HttpStatus.CONFLICT;
          message = 'Record already exists!';
          break;
        case 'P2025':
          status = HttpStatus.NOT_FOUND;
          message = 'Record could not be found!';
          break;
        case 'P2003':
          status = HttpStatus.BAD_REQUEST;
          message = 'Foreign key constraint failed!';
          break;
        default:
          message = 'Database error occurred!';
          break;
      }
      errorDetails = { code: exception.code, meta: exception.meta };
    } else if (exception instanceof Prisma.PrismaClientUnknownRequestError) {
      message = 'Unknown database error occurred!';
      errorDetails = { message: exception.message };
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Validation error occurred!';
      errorDetails = { message: exception.message };
    } else if (exception instanceof Error) {
      message = exception.message || 'An unexpected error occurred';
      errorDetails = { 
        name: exception.name,
        stack: exception.stack 
      };
    }

    // Log the error with detailed information
    this.logger.error(
      `Exception occurred: ${message}`,
      {
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
        method: request.method,
        body: request.body,
        query: request.query,
        params: request.params,
        headers: request.headers,
        error: errorDetails,
        stack: exception instanceof Error ? exception.stack : undefined,
      },
      'GlobalExceptionFilter',
    );

    // Send response
    response.status(status).json({
      status: false,
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV === 'development' && { error: errorDetails }),
    });
  }
} 