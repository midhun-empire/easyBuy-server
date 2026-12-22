import type {
    Request,
    Response,
    NextFunction
} from "express";

import { GatewayError } from "../errors/GatewayError";

import { logger } from "../infrastructure/logger";


export function errorMiddleware(

    error: unknown,

    req: Request,

    res: Response,

    next: NextFunction

): void {


    if (res.headersSent) {

        next(error);

        return;

    }


    if (error instanceof GatewayError) {

        res.status(error.statusCode).json({

            success: false,

            message: error.message,

            code: error.code,

            requestId: req.requestId

        });

        return;

    }


    logger.error(

        {
            requestId: req.requestId,

            method: req.method,

            path: req.path,

            errorName:
                error instanceof Error
                    ? error.name
                    : "UnknownError",

            errorMessage:
                error instanceof Error
                    ? error.message
                    : "Unknown error"
        },

        "Unhandled API Gateway error"

    );


    res.status(500).json({

        success: false,

        message: "Internal gateway error",

        code: "INTERNAL_GATEWAY_ERROR",

        requestId: req.requestId

    });

}