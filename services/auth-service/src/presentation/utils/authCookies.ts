import type {
    Request,
    Response,
    CookieOptions
} from "express";

import { Role } from "@easybuy/common";

import { env } from "../../infrastructure/config/env";


const cookieNames: Record<Role, string> = {

    [Role.USER]: "user_refresh_token",

    [Role.ADMIN]: "admin_refresh_token",

    [Role.VENDOR]: "vendor_refresh_token",

    [Role.DELIVERY_AGENT]: "delivery_refresh_token"

};


const cookieOptions: CookieOptions = {

    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/api/v1/auth"

};


export function setRefreshCookie( res: Response,  role: Role, refreshToken: string): void {

    res.cookie(

        cookieNames[role],

        refreshToken,

        {
            ...cookieOptions,

            maxAge: 7 * 24 * 60 * 60 * 1000
        }

    );

}


export function getRefreshCookie(req: Request, role: Role): string | undefined {

    return req.cookies?.[cookieNames[role]];

}


export function clearRefreshCookie(res: Response,role: Role): void {

    res.clearCookie(

        cookieNames[role],

        cookieOptions

    );

}