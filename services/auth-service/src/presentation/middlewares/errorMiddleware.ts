import type {
    Request,
    Response,
    NextFunction
} from "express";

import { ZodError } from "zod";

import { AppError } from "../../domain/errors/AppError";


// ========================================
// Application error status mapping
// ========================================

const errorStatusMap: Record<string, number> = {

    // Bad request

    INVALID_ROLE: 400,
    PASSWORD_MISMATCH: 400,
    INVALID_OTP: 400,
    INVALID_VERIFICATION_REQUEST: 400,
    INVALID_RESET_REQUEST: 400,
    INVALID_REJECTION_REASON: 400,


    // Unauthorized

    UNAUTHORIZED: 401,
    INVALID_CREDENTIALS: 401,
    INVALID_ACCESS_TOKEN: 401,
    ACCESS_TOKEN_REQUIRED: 401,
    INVALID_REFRESH_TOKEN: 401,


    // Forbidden

    INVALID_SESSION_ROLE: 403,
    EMAIL_NOT_VERIFIED: 403,
    ACCOUNT_NOT_ACTIVE: 403,
    ACCOUNT_PENDING_APPROVAL: 403,
    ACCOUNT_REJECTED: 403,
    ACCOUNT_BLOCKED: 403,
    ACCOUNT_DEACTIVATED: 403,
    FORBIDDEN: 403,


    // Not found

    ACCOUNT_NOT_FOUND: 404,


    // Conflict

    EMAIL_ALREADY_EXISTS: 409,
    PHONE_ALREADY_EXISTS: 409,
    ACCOUNT_ALREADY_EXISTS: 409,
    VERIFICATION_FAILED: 409,
    INVALID_ACCOUNT_STATUS: 409,
    ACCOUNT_STATUS_CONFLICT: 409,


    // Too many requests

    OTP_COOLDOWN: 429,

    INVALID_CURRENT_PASSWORD: 403,

    CONTACT_VALUE_UNCHANGED: 400,

    CONTACT_CHANGE_CONFLICT: 409,

    INVALID_CONTACT_CHANGE_REQUEST: 400,

    CONTACT_CHANGE_EXPIRED: 410,


    OTP_MAX_ATTEMPTS: 429,

    CONTACT_CHANGE_COOLDOWN: 429,

    CONTACT_CHANGE_RESEND_FAILED: 400,

    OTP_DELIVERY_FAILED: 503

};


// ========================================
// Global error middleware
// ========================================

export const errorMiddleware = (

    error: unknown,

    req: Request,

    res: Response,

    next: NextFunction

): void => {


    // Response already sent

    if (res.headersSent) {

        next(error);

        return;

    }


    // ========================================
    // Zod validation errors
    // ========================================

    if (error instanceof ZodError) {

        res.status(400).json({

            success: false,

            message: "Request validation failed",

            code: "VALIDATION_ERROR",

            errors: error.issues.map(issue => ({

                field: issue.path.length
                    ? issue.path.map(String).join(".")
                    : "body",

                message: issue.message

            }))

        });

        return;

    }


    // ========================================
    // Application errors
    // ========================================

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


    // ========================================
    // Invalid JSON request body
    // ========================================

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


    // ========================================
    // Request body too large
    // ========================================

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


    // ========================================
    // Unexpected internal errors
    // ========================================

    console.error(
        "\n========== BACKEND ERROR =========="
    );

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


    console.error(
        "===================================\n"
    );


    res.status(500).json({

        success: false,

        message: "Internal server error",

        code: "INTERNAL_SERVER_ERROR"

    });

};