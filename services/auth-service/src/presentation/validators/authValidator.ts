import { z } from "zod";
import { Role } from "@easybuy/common";

const emailSchema = z
    .string()
    .trim()
    .email("Invalid email address")
    .toLowerCase();

const passwordSchema = z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password is too long")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[a-z]/, "Include a lowercase letter")
    .regex(/[0-9]/, "Include a number")
    .regex(/[^A-Za-z0-9]/, "Include a special character")
    .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password must not exceed 72 bytes"
    );

const otpSchema = z
    .string()
    .regex(/^\d{6}$/, "OTP must contain 6 digits");



export const registerSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, "Name must contain at least 2 characters")
            .max(100),

        email: emailSchema,

        phone: z
            .string()
            .trim()
            .regex(
                /^\+[1-9]\d{7,14}$/,
                "Enter a valid phone number with country code"
            ),

        password: passwordSchema,

        confirmPassword: z.string()
    })
    .strict()
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: "Passwords do not match",
            path: ["confirmPassword"]
        }
    );



export const loginSchema = z
    .object({
        email: emailSchema,

        password: z
            .string()
            .min(1, "Password is required")
            .refine(
                (password) =>
                    Buffer.byteLength(password, "utf8") <= 72,
                "Invalid password"
            ),

        role: z.nativeEnum(Role)
    })
    .strict();



export const verifyOtpSchema = z
    .object({
        email: emailSchema,
        otp: otpSchema
    })
    .strict();



export const resendOtpSchema = z
    .object({
        email: emailSchema
    })
    .strict();


export const forgotPasswordSchema = z
    .object({
        email: emailSchema
    })
    .strict();


// Reset password
export const resetPasswordSchema = z
    .object({
        email: emailSchema,
        otp: otpSchema,
        newPassword: passwordSchema,
        confirmPassword: z.string()
    })
    .strict()
    .refine(
        (data) => data.newPassword === data.confirmPassword,
        {
            message: "Passwords do not match",
            path: ["confirmPassword"]
        }
    );



export const refreshTokenSchema = z
    .string()
    .regex(
        /^[0-9a-f-]{36}\.[0-9a-f]{64}$/i,
        "Invalid refresh token"
    );

    export const sessionRoleSchema = z.object({

    role: z.nativeEnum(Role)

});