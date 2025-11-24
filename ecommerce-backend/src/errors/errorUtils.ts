import httpStatus from "http-status";
import ApiError from "./ApiError";

export class ErrorUtils {
  // Common validation errors
  static throwValidationError(message: string, field?: string) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Validation failed: ${message}`);
  }

  // Resource not found errors
  static throwNotFoundError(resource: string, id?: string) {
    const message = id
      ? `${resource} with ID '${id}' not found`
      : `${resource} not found`;
    throw new ApiError(httpStatus.NOT_FOUND, message);
  }

  // Unauthorized access errors
  static throwUnauthorizedError(message: string = "Unauthorized access") {
    throw new ApiError(httpStatus.UNAUTHORIZED, message);
  }

  // Forbidden access errors
  static throwForbiddenError(message: string = "Access forbidden") {
    throw new ApiError(httpStatus.FORBIDDEN, message);
  }

  // Conflict errors (e.g., duplicate entries)
  static throwConflictError(message: string) {
    throw new ApiError(httpStatus.CONFLICT, message);
  }

  // Bad request errors
  static throwBadRequestError(message: string) {
    throw new ApiError(httpStatus.BAD_REQUEST, message);
  }

  // Internal server errors
  static throwInternalError(message: string = "Internal server error") {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, message);
  }

  // Too many requests errors
  static throwTooManyRequestsError(message: string = "Too many requests") {
    throw new ApiError(httpStatus.TOO_MANY_REQUESTS, message);
  }

  // Service unavailable errors
  static throwServiceUnavailableError(message: string = "Service unavailable") {
    throw new ApiError(httpStatus.SERVICE_UNAVAILABLE, message);
  }

  // Helper to create consistent error messages for CRUD operations
  static createCrudError(
    operation: "create" | "read" | "update" | "delete",
    resource: string,
    reason?: string
  ) {
    const operationText = {
      create: "create",
      read: "retrieve",
      update: "update",
      delete: "delete",
    }[operation];

    const baseMessage = `Failed to ${operationText} ${resource}`;
    const fullMessage = reason ? `${baseMessage}: ${reason}` : baseMessage;

    const statusCode =
      operation === "read" ? httpStatus.NOT_FOUND : httpStatus.BAD_REQUEST;
    throw new ApiError(statusCode, fullMessage);
  }

  // Helper to create file operation errors
  static createFileError(
    operation: "upload" | "delete" | "process",
    reason?: string
  ) {
    const baseMessage = `File ${operation} failed`;
    const fullMessage = reason ? `${baseMessage}: ${reason}` : baseMessage;
    throw new ApiError(httpStatus.BAD_REQUEST, fullMessage);
  }

  // Helper to create database connection errors
  static createDbConnectionError(reason?: string) {
    const message = reason
      ? `Database connection failed: ${reason}`
      : "Database connection failed";
    throw new ApiError(httpStatus.SERVICE_UNAVAILABLE, message);
  }

  // Handle unknown errors with proper type checking
  static handleUnknownError(
    error: unknown,
    context: string = "Operation"
  ): never {
    if (error instanceof ApiError) {
      throw error;
    }

    // Type guard for error objects
    const isErrorObject = (err: unknown): err is Record<string, any> => {
      return err !== null && typeof err === "object";
    };

    // Handle Stripe-specific errors
    if (isErrorObject(error)) {
      if (
        error.type === "StripeCardError" ||
        error.type === "StripeInvalidRequestError"
      ) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Stripe error: ${error.message || "Unknown Stripe error"}`
        );
      }

      // Handle Prisma errors
      if (error.code) {
        switch (error.code) {
          case "P2025":
            throw new ApiError(httpStatus.NOT_FOUND, "Record not found");
          case "P2002":
            throw new ApiError(
              httpStatus.CONFLICT,
              "Unique constraint violation"
            );
          case "P2003":
            throw new ApiError(
              httpStatus.BAD_REQUEST,
              "Foreign key constraint violation"
            );
          default:
            throw new ApiError(
              httpStatus.INTERNAL_SERVER_ERROR,
              `Database error: ${error.message || "Unknown database error"}`
            );
        }
      }

      // Handle standard Error objects
      if (error.message) {
        throw new ApiError(
          httpStatus.INTERNAL_SERVER_ERROR,
          `${context} failed: ${error.message}`
        );
      }
    }

    // Fallback for truly unknown errors
    console.error(`Unknown error in ${context}:`, error);
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      `${context} failed: Unknown error occurred`
    );
  }
}

export default ErrorUtils;
