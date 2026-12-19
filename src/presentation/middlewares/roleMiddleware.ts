import type { Request, Response,NextFunction} from "express";

import { Role } from "@easybuy/common";

import { AppError } from "../../domain/errors/AppError";


export const authorizeRoles = (...allowedRoles: Role[]) => {

    return ( req: Request,   _res: Response,  next: NextFunction ): void => {

        if (!req.user) {

            next(
                new AppError(
                    "Authentication is required",
                    "ACCESS_TOKEN_REQUIRED"
                )
            );

            return;
        }

        if (!allowedRoles.includes(req.user.role)) {

            next(
                new AppError(
                    "You do not have permission to access this resource",
                    "FORBIDDEN"
                )
            );

            return;
        }

        next();
    };
};