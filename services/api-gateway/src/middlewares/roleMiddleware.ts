import type {
    Request,
    Response,
    NextFunction
} from "express";

import { GatewayError } from "../errors/GatewayError";


type Role =
    | "USER"
    | "ADMIN"
    | "VENDOR"
    | "DELIVERY_AGENT";


export function authorize(...allowedRoles: Role[]) {

    return (

        req: Request,

        _res: Response,

        next: NextFunction

    ): void => {


        if (!req.user) {

            next(

                new GatewayError(

                    401,

                    "UNAUTHORIZED",

                    "Authentication is required"

                )

            );

            return;

        }


        if (!allowedRoles.includes(req.user.role)) {

            next(

                new GatewayError(

                    403,

                    "FORBIDDEN",

                    "You do not have permission to access this resource"

                )

            );

            return;

        }


        next();

    };

}