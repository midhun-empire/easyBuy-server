import "express-serve-static-core";


declare module "express-serve-static-core" {

    interface Request {

        requestId?: string;

        user?: {

            sub: string;

            role:
                | "USER"
                | "ADMIN"
                | "VENDOR"
                | "DELIVERY_AGENT";

            sid: string;

            iat?: number;

            exp?: number;

        };

    }

}


export {};