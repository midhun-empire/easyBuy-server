import { z } from "zod";

const currentPassword = z.string()
    .min(1, "Current password is required")
    .max(128);

export const requestEmailChangeSchema = z.object({

    newEmail: z.string()
        .trim()
        .email("Enter a valid email address")
        .max(254)
        .transform(value => value.toLowerCase()),

    currentPassword

}).strict();

export const requestPhoneChangeSchema = z.object({

    newPhone: z.string()
        .trim()
        .regex(
            /^\+[1-9]\d{7,14}$/,
            "Enter phone number with country code"
        ),

    currentPassword

}).strict();

export const verifyContactChangeSchema = z.object({

    requestId: z.string().uuid(),

    otp: z.string().regex(
        /^\d{6}$/,
        "OTP must contain six digits"
    )

}).strict();

export const resendContactChangeSchema = z.object({

    requestId: z.string().uuid()

}).strict();