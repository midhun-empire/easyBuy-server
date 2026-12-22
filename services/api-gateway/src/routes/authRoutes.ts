import { Router } from "express";

import { SERVICES } from "../config/services";

import { authenticate } from "../middlewares/authMiddleware";

import { authorize } from "../middlewares/roleMiddleware";

import {
    authRateLimiter
} from "../middlewares/rateLimitMiddleware";

import {
    createServiceProxy
} from "../proxy/serviceProxy";


const router = Router();


const authProxy = createServiceProxy(SERVICES.AUTH);


// ========================================
// PUBLIC AUTHENTICATION ROUTES
// ========================================


router.post(

    "/register/user",

    authRateLimiter,

    authProxy

);


router.post(

    "/register/vendor",

    authRateLimiter,

    authProxy

);


router.post(

    "/register/delivery-agent",

    authRateLimiter,

    authProxy

);


router.post(

    "/login",

    authRateLimiter,

    authProxy

);


router.post(

    "/verify-otp",

    authRateLimiter,

    authProxy

);


router.post(

    "/resend-otp",

    authRateLimiter,

    authProxy

);


router.post(

    "/forgot-password",

    authRateLimiter,

    authProxy

);


router.post(

    "/reset-password",

    authRateLimiter,

    authProxy

);


// Refresh token is validated by Auth Service
// using the role-specific HttpOnly cookie.

router.post(

    "/refresh-token",

    authProxy

);


// Logout uses the refresh token cookie.

router.post(

    "/logout",

    authProxy

);


// ========================================
// ADMIN ACCOUNT MANAGEMENT ROUTES
// ========================================


router.get(

    "/admin/accounts",

    authenticate,

    authorize("ADMIN"),

    authProxy

);


router.get(

    "/admin/accounts/:accountId",

    authenticate,

    authorize("ADMIN"),

    authProxy

);


router.patch(

    "/admin/accounts/:accountId/approve",

    authenticate,

    authorize("ADMIN"),

    authProxy

);


router.patch(

    "/admin/accounts/:accountId/reject",

    authenticate,

    authorize("ADMIN"),

    authProxy

);

router.post(
    "/change-email/request",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);

router.post(
    "/change-email/verify",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);

router.post(
    "/change-email/resend",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);

router.post(
    "/change-phone/request",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);

router.post(
    "/change-phone/verify",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);

router.post(
    "/change-phone/resend",
    authenticate,
    authorize("USER"),
    authRateLimiter,
    authProxy
);


export default router;