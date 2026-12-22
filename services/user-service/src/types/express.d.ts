import "express-serve-static-core";

import type { Role } from "@easybuy/common";

declare module "express-serve-static-core" {

    interface Request {

        user?: {

            sub: string;

            role: Role;

            sid: string;

            exp: number;
        };
    }
}

export {};