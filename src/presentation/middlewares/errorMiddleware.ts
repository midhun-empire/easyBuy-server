import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../../domain/errors/AppError";

const errorStatusMap: Record<string, number> = {

    // Bad request

    INVALID_ROLE: 400,
    PASSWORD_MISMATCH: 400,
    INVALID_OTP: 400,
    INVALID_VERIFICATION_REQUEST: 400,
    INVALID_RESET_REQUEST: 400,

    // Unauthorized

    INVALID_CREDENTIALS: 401,
    INVALID_ACCESS_TOKEN: 401,
    ACCESS_TOKEN_REQUIRED: 401,
    INVALID_REFRESH_TOKEN: 401,

    // Forbidden

    EMAIL_NOT_VERIFIED: 403,
    ACCOUNT_NOT_ACTIVE: 403,
    FORBIDDEN: 403,

    // Not found

    ACCOUNT_NOT_FOUND: 404,

    // Conflict

    EMAIL_ALREADY_EXISTS: 409,
    PHONE_ALREADY_EXISTS: 409,
    ACCOUNT_ALREADY_EXISTS: 409,
    VERIFICATION_FAILED: 409,

    // Too many requests

    OTP_COOLDOWN: 429
};


export const errorMiddleware = (
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    if (res.headersSent) {

        next(error);
        return;
    }

    // Application errors

    if (error instanceof AppError) {

        const statusCode =
            errorStatusMap[error.code] ?? 500;

        if (statusCode === 500) {

            console.error(
                "Unhandled application error:",
                error.code
            );

            if (process.env.NODE_ENV === "development") {

                console.error("Message:", error.message);
                console.error("Stack:", error.stack);
            }
        }

        res.status(statusCode).json({

            success: false,

            message: statusCode === 500
                ? "Internal server error"
                : error.message,

            code: statusCode === 500
                ? "INTERNAL_SERVER_ERROR"
                : error.code
        });

        return;
    }

    // Invalid JSON request body

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {

        res.status(400).json({

            success: false,
            message: "Invalid JSON request body",
            code: "INVALID_JSON"
        });

        return;
    }

    // Request body too large

    if (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        error.status === 413
    ) {

        res.status(413).json({

            success: false,
            message: "Request body is too large",
            code: "PAYLOAD_TOO_LARGE"
        });

        return;
    }

    // Unexpected internal errors

    console.error("\n========== BACKEND ERROR ==========");

    console.error("Method:", req.method);
    console.error("Path:", req.path);

    if (error instanceof Error) {

        console.error("Error name:", error.name);

        if (process.env.NODE_ENV === "development") {

            console.error("Error message:", error.message);
            console.error("Stack trace:", error.stack);
        }

    } else {

        console.error("Unknown error");
    }

    console.error("===================================\n");

    res.status(500).json({

        success: false,
        message: "Internal server error",
        code: "INTERNAL_SERVER_ERROR"
    });
};