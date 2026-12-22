import type {
    Request,
    Response,
    NextFunction
} from "express";

import jwt from "jsonwebtoken";

import { z } from "zod";

import { Role } from "@easybuy/common";

import { env } from "../../infrastructure/config/env";

import { AppError } from "../../domain/errors/AppError";

const payloadSchema = z.object({

    sub: z.string().min(1),

    role: z.nativeEnum(Role),

    sid: z.string().min(1),

    exp: z.number()
});

export function authenticate(
    req: Request,
    _res: Response,
    next: NextFunction
): void {

    try {

        const authorization =
            req.headers.authorization;

        const parts =
            authorization?.split(" ");

        if (
            !parts ||
            parts.length !== 2 ||
            parts[0].toLowerCase() !== "bearer" ||
            !parts[1]
        ) {

            return next(
                new AppError(
                    "Access token required",
                    "ACCESS_TOKEN_REQUIRED",
                    401
                )
            );
        }

        const decoded = jwt.verify(
            parts[1],
            env.JWT_PUBLIC_KEY,
            {
                algorithms: ["RS256"],

                issuer: env.JWT_ISSUER,

                audience: env.JWT_AUDIENCE
            }
        );

        const result =
            payloadSchema.safeParse(decoded);

        if (!result.success) {

            return next(
                new AppError(
                    "Invalid access token",
                    "INVALID_ACCESS_TOKEN",
                    401
                )
            );
        }

        req.user = result.data;

        next();

    } catch (error) {

        if (error instanceof jwt.TokenExpiredError) {

            return next(
                new AppError(
                    "Access token expired",
                    "ACCESS_TOKEN_EXPIRED",
                    401
                )
            );
        }

        if (error instanceof jwt.JsonWebTokenError) {

            return next(
                new AppError(
                    "Invalid access token",
                    "INVALID_ACCESS_TOKEN",
                    401
                )
            );
        }

        next(error);
    }
}

export function authorizeCustomer(
    req: Request,
    _res: Response,
    next: NextFunction
): void {

    if (req.user?.role !== Role.USER) {

        return next(
            new AppError(
                "Access denied",
                "FORBIDDEN",
                403
            )
        );
    }

    next();
}