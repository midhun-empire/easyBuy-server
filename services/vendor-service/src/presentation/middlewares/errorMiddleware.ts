import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";

import { MulterError } from "multer";

import { AppError } from "../../domain/errors/AppError";

export function errorMiddleware(
  error: unknown,

  _req: Request,

  res: Response,

  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);

    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,

      message: error.message,

      code: error.code,
    });

    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,

      message: "Validation failed",

      code: "VALIDATION_ERROR",

      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),

        message: issue.message,
      })),
    });

    return;
  }

  if (error instanceof MulterError) {
    res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
      success: false,

      message: error.message,

      code: error.code,
    });

    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    res.status(400).json({
      success: false,

      message: "Invalid JSON request",

      code: "INVALID_JSON",
    });

    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    res.status(413).json({
      success: false,

      message: "Request body too large",

      code: "PAYLOAD_TOO_LARGE",
    });

    return;
  }

  console.error("Vendor Service error", error);

  res.status(500).json({
    success: false,

    message: "Internal server error",

    code: "INTERNAL_SERVER_ERROR",
  });
}
