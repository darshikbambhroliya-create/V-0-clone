export type SuccessResult<T> = {
  success: true;
  message: string;
  data: T;
  statusCode: number;
};

export type ErrorResult = {
  success: false;
  message: string;
  code?: string;
  statusCode: number;
};

export type ActionResult<T> = SuccessResult<T> | ErrorResult;

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code?: string;

  constructor(message: string, statusCode = 400, code?: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class ApiResponse {
  /**
   * Returns a plain serializable success object (safe for Next.js Server Actions & Route Handlers).
   */
  static success<T>(
    data: T,
    message = "Success",
    statusCode = 200
  ): SuccessResult<T> {
    return {
      success: true,
      message,
      data,
      statusCode,
    };
  }

  /**
   * Returns a plain serializable error object (safe for Next.js Server Actions & Route Handlers).
   */
  static error(
    error: unknown,
    fallbackMessage = "Something went wrong",
    statusCode = 500
  ): ErrorResult {
    if (error instanceof AppError) {
      return {
        success: false,
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
      };
    }

    if (error instanceof Error) {
      return {
        success: false,
        message: error.message || fallbackMessage,
        statusCode,
      };
    }

    if (typeof error === "string" && error.trim()) {
      return {
        success: false,
        message: error,
        statusCode,
      };
    }

    return {
      success: false,
      message: fallbackMessage,
      statusCode,
    };
  }
}

/**
 * Unwraps an {@link ActionResult}: returns `result.data` on success,
 * or throws an {@link AppError} on failure (ideal for TanStack Query).
 */
export function unwrapActionResult<T>(result: ActionResult<T>): T {
  if (!result.success) {
    throw new AppError(result.message, result.statusCode, result.code);
  }
  return result.data;
}
