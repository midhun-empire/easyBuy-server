import jwt from "jsonwebtoken";

import type {
    Request,
    Response,
    NextFunction
} from "express";

import { z } from "zod";

import { env } from "../config/env";

import { GatewayError } from "../errors/GatewayError";


const accessTokenSchema = z.object({

    sub: z.string().min(1),

    role: z.enum([
        "USER",
        "ADMIN",
        "VENDOR",
        "DELIVERY_AGENT"
    ]),

    sid: z.string().min(1),

    iat: z.number().optional(),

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


        if (!authorization) {

            throw new GatewayError(

                401,

                "ACCESS_TOKEN_REQUIRED",

                "Access token is required"

            );

        }


        const parts = authorization.trim().split(/\s+/);


        if (

            parts.length !== 2 ||

            parts[0].toLowerCase() !== "bearer" ||

            !parts[1]

        ) {

            throw new GatewayError(

                401,

                "INVALID_ACCESS_TOKEN",

                "Invalid authorization header"

            );

        }


        const token = parts[1];


        const decoded = jwt.verify(

            token,

            env.JWT_PUBLIC_KEY,

            {
                algorithms: ["RS256"],

                issuer: env.JWT_ISSUER,

                audience: env.JWT_AUDIENCE
            }

        );


        const result = accessTokenSchema.safeParse(decoded);


        if (!result.success) {

            throw new GatewayError(

                401,

                "INVALID_ACCESS_TOKEN",

                "Invalid access token claims"

            );

        }


        req.user = result.data;


        next();

    } catch (error) {


        if (error instanceof GatewayError) {

            next(error);

            return;

        }


        if (error instanceof jwt.TokenExpiredError) {

            next(

                new GatewayError(

                    401,

                    "ACCESS_TOKEN_EXPIRED",

                    "Access token has expired"

                )

            );

            return;

        }


        if (error instanceof jwt.JsonWebTokenError) {

            next(

                new GatewayError(

                    401,

                    "INVALID_ACCESS_TOKEN",

                    "Access token is invalid"

                )

            );

            return;

        }


        next(error);

    }

}