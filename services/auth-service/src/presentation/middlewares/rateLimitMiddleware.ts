import { rateLimit } from "express-rate-limit";


const createRateLimiter = (
    windowMs: number,
    limit: number,
    message: string
) => {

    return rateLimit({

        windowMs,

        limit,

        standardHeaders: "draft-7",

        legacyHeaders: false,

        message: {
            success: false,
            message,
            code: "TOO_MANY_REQUESTS"
        }
    });
};


// General API rate limit

export const generalRateLimiter = createRateLimiter(
    150 * 60 * 1000,
    300,
    "Too many requests. Please try again later."
);


// Login rate limit

export const loginRateLimiter = createRateLimiter(
    15 * 60 * 1000,
    10,
    "Too many login attempts. Please try again later."
);


// Registration rate limit

export const registerRateLimiter = createRateLimiter(
    60 * 60 * 1000,
    10,
    "Too many registration requests."
);


// OTP sending rate limit

export const otpSendRateLimiter = createRateLimiter(
    15 * 60 * 1000,
    5,
    "Too many OTP requests. Please try again later."
);


// OTP verification rate limit

export const otpVerifyRateLimiter = createRateLimiter(
    15 * 60 * 1000,
    20,
    "Too many OTP verification attempts."
);


// Refresh token rate limit

export const refreshRateLimiter = createRateLimiter(
    15 * 60 * 1000,
    60,
    "Too many token refresh requests."
);