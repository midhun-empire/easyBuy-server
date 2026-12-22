import type {
    Request,
    Response,
    NextFunction
} from "express";

import { ZodError } from "zod";

import { MulterError } from "multer";

import { AppError } from "../../domain/errors/AppError";

export function errorMiddleware(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void {

    if (res.headersSent) {

        next(error);

        return;
    }

    if (error instanceof AppError) {

        res.status(error.statusCode).json({

            success: false,

            message: error.message,

            code: error.code
        });

        return;
    }

    if (error instanceof ZodError) {

        res.status(400).json({

            success: false,

            message: "Validation failed",

            code: "VALIDATION_ERROR",

            errors: error.issues.map(issue => ({

                field: issue.path.join("."),

                message: issue.message
            }))
        });

        return;
    }

    if (error instanceof MulterError) {

        res.status(
            error.code === "LIMIT_FILE_SIZE"
                ? 413
                : 400
        ).json({

            success: false,

            message: error.code === "LIMIT_FILE_SIZE"
                ? "Image cannot exceed 5 MB"
                : "Invalid file upload",

            code: error.code
        });

        return;
    }

    const bodyError =
        error as { type?: string };

    if (
        bodyError?.type === "entity.parse.failed" ||
        bodyError?.type === "entity.too.large"
    ) {

        const tooLarge =
            bodyError.type === "entity.too.large";

        res.status(tooLarge ? 413 : 400).json({

            success: false,

            message: tooLarge
                ? "Request body is too large"
                : "Invalid JSON request",

            code: tooLarge
                ? "PAYLOAD_TOO_LARGE"
                : "INVALID_JSON"
        });

        return;
    }

    console.error(
        "User Service error:",
        error instanceof Error
            ? error.name
            : "UnknownError"
    );

    res.status(500).json({

        success: false,

        message: "Internal server error",

        code: "INTERNAL_SERVER_ERROR"
    });
}