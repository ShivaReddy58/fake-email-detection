/**
 * Error Handler Utility
 * Centralized error handling and logging
 */

export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface AppError {
  message: string;
  code?: string;
  severity: ErrorSeverity;
  timestamp: Date;
  context?: Record<string, unknown>;
  stack?: string;
}

/**
 * Custom Application Error Class
 */
export class CustomError extends Error {
  public code: string;
  public severity: ErrorSeverity;
  public context: Record<string, unknown>;

  constructor(
    message: string,
    code: string = 'UNKNOWN_ERROR',
    severity: ErrorSeverity = 'error',
    context: Record<string, unknown> = {}
  ) {
    super(message);
    this.code = code;
    this.severity = severity;
    this.context = context;
    this.name = 'CustomError';
  }
}

/**
 * Error Logger
 */
class ErrorLogger {
  private logs: AppError[] = [];
  private maxLogs = 100;

  log(error: Error | string, severity: ErrorSeverity = 'error', context?: Record<string, unknown>) {
    const appError: AppError = {
      message: error instanceof Error ? error.message : error,
      code: error instanceof CustomError ? error.code : 'UNKNOWN',
      severity,
      timestamp: new Date(),
      context,
      stack: error instanceof Error ? error.stack : undefined,
    };

    this.logs.push(appError);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`[${severity.toUpperCase()}] ${appError.code}`);
      console.error(appError.message);
      if (context) console.log('Context:', context);
      if (appError.stack) console.log('Stack:', appError.stack);
      console.groupEnd();
    }

    // Send to monitoring service (implement as needed)
    this.sendToMonitoring(appError);
  }

  private sendToMonitoring(error: AppError) {
    // Implement integration with Sentry, LogRocket, etc.
    // Example:
    // if (window.Sentry) {
    //   window.Sentry.captureException(error);
    // }
  }

  getLogs(): AppError[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }
}

export const errorLogger = new ErrorLogger();

/**
 * Handle API errors with user-friendly messages
 */
export function handleAPIError(error: unknown): {
  message: string;
  code: string;
} {
  if (error instanceof Response) {
    const statusCode = error.status;

    switch (statusCode) {
      case 400:
        return { message: 'Invalid request. Please check your input.', code: 'INVALID_REQUEST' };
      case 401:
        return { message: 'Unauthorized. Please log in.', code: 'UNAUTHORIZED' };
      case 403:
        return { message: 'Access denied. You do not have permission.', code: 'FORBIDDEN' };
      case 404:
        return { message: 'Resource not found.', code: 'NOT_FOUND' };
      case 429:
        return { message: 'Too many requests. Please wait before trying again.', code: 'RATE_LIMIT' };
      case 500:
        return { message: 'Server error. Please try again later.', code: 'SERVER_ERROR' };
      default:
        return { message: 'An error occurred. Please try again.', code: 'UNKNOWN_ERROR' };
    }
  }

  if (error instanceof TypeError) {
    return { message: 'Network error. Please check your connection.', code: 'NETWORK_ERROR' };
  }

  if (error instanceof CustomError) {
    return { message: error.message, code: error.code };
  }

  if (error instanceof Error) {
    return { message: error.message, code: 'UNKNOWN_ERROR' };
  }

  return { message: 'An unknown error occurred.', code: 'UNKNOWN_ERROR' };
}

/**
 * Validate API response
 */
export function validateResponse<T>(response: unknown): T | null {
  if (response === null || response === undefined) {
    errorLogger.log('Invalid response: null or undefined', 'warning');
    return null;
  }

  return response as T;
}

/**
 * Retry failed operations with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.log(`[v0] Retrying after ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

/**
 * Timeout promise
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 30000
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Operation timed out after ${timeoutMs}ms`)),
        timeoutMs
      )
    ),
  ]);
}

/**
 * Safe JSON parse
 */
export function safeJSONParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json) as T;
  } catch (error) {
    errorLogger.log(error, 'warning', { originalJSON: json });
    return fallback;
  }
}
