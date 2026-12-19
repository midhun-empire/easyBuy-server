import type {Request, Response, NextFunction} from "express";

import type { ITokenService} from "../../application/services/ITokenService";

import { AppError } from "../../domain/errors/AppError";


export const authenticate = ( tokenService: ITokenService) => {

    return (  req: Request,  _res: Response, next: NextFunction ): void => {

        try {

            const authorization = req.headers.authorization;

            if (!authorization) {

                throw new AppError(
                    "Access token is required",
                    "ACCESS_TOKEN_REQUIRED"
                );
            }

            const parts = authorization.trim().split(/\s+/);

            if (
                parts.length !== 2 ||
                parts[0].toLowerCase() !== "bearer" ||
                !parts[1]
            ) {

                throw new AppError(
                    "Invalid authorization header",
                    "INVALID_ACCESS_TOKEN"
                );
            }

            const token = parts[1];

            const payload = tokenService.verifyAccessToken(token);

            req.user = payload;

            next();

        } catch (error) {

            next(error);

        }
    };
};