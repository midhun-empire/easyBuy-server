import { Router } from "express";

import {
    container
} from "../../di/container";

import {
    AuthController
} from "../controllers/AuthController";

import {
    validateBody
} from "../middlewares/validateMiddleware";

import {
    registerSchema,
    loginSchema,
    verifyOtpSchema,
    resendOtpSchema,
    forgotPasswordSchema,
    resetPasswordSchema
} from "../validators/authValidator";

import {
    loginRateLimiter,
    registerRateLimiter,
    otpSendRateLimiter,
    otpVerifyRateLimiter,
    refreshRateLimiter
} from "../middlewares/rateLimitMiddleware";


const router = Router();

const authController =
    container.resolve(AuthController);


// ========================================
// Register user
// ========================================

router.post(
    "/register/user",

    registerRateLimiter,

    validateBody(registerSchema),

    authController.registerUser
);


// ========================================
// Register vendor
// ========================================

router.post(
    "/register/vendor",

    registerRateLimiter,

    validateBody(registerSchema),

    authController.registerVendor
);


// ========================================
// Register delivery agent
// ========================================

router.post(
    "/register/delivery-agent",

    registerRateLimiter,

    validateBody(registerSchema),

    authController.registerDeliveryAgent
);


// ========================================
// Login
// ========================================

router.post(
    "/login",

    loginRateLimiter,

    validateBody(loginSchema),

    authController.login
);


// ========================================
// Verify OTP
// ========================================

router.post(
    "/verify-otp",

    otpVerifyRateLimiter,

    validateBody(verifyOtpSchema),

    authController.verifyOtp
);


// ========================================
// Resend OTP
// ========================================

router.post(
    "/resend-otp",

    otpSendRateLimiter,

    validateBody(resendOtpSchema),

    authController.resendOtp
);


// ========================================
// Forgot password
// ========================================

router.post(
    "/forgot-password",

    otpSendRateLimiter,

    validateBody(forgotPasswordSchema),

    authController.forgotPassword
);


// ========================================
// Reset password
// ========================================

router.post(
    "/reset-password",

    otpVerifyRateLimiter,

    validateBody(resetPasswordSchema),

    authController.resetPassword
);


// ========================================
// Refresh token
// ========================================

router.post(
    "/refresh-token",

    refreshRateLimiter,

    authController.refreshToken
);


// ========================================
// Logout
// ========================================

router.post(
    "/logout",

    authController.logout
);


export default router;