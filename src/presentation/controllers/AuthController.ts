import type { Request,   Response} from "express";

import { injectable } from "tsyringe";

import { Role } from "@easybuy/common";

import { env } from "../../infrastructure/config/env";

import { AppError } from "../../domain/errors/AppError";

import {
    RegisterUseCase
} from "../../application/use-cases/RegisterUseCase";

import { LoginUseCase } from "../../application/use-cases/loginUseCase";

import {
    VerifyOtpUseCase
} from "../../application/use-cases/verifyOtpUseCase";

import {
    ResendOtpUseCase
} from "../../application/use-cases/resendOtpUseCase";

import {
    ForgotPasswordUseCase
} from "../../application/use-cases/forgotPasswordUseCase";

import {
    ResetPasswordUseCase
} from "../../application/use-cases/resetPasswordUseCase";

import {
    RefreshTokenUseCase
} from "../../application/use-cases/refreshTokenUseCase";

import {
    LogoutUseCase
} from "../../application/use-cases/logoutUseCase";

import type {
    RegisterRequestDTO,
    LoginRequestDTO,
    VerifyOtpRequestDTO,
    ResendOtpRequestDTO,
    ForgotPasswordRequestDTO,
    ResetPasswordRequestDTO
} from "../../application/dto/authDto";

import {
    refreshTokenSchema
} from "../validators/authValidator";


type RegistrationRole =
    | Role.USER
    | Role.VENDOR
    | Role.DELIVERY_AGENT;


@injectable()
export class AuthController {

    constructor(
        private readonly registerUseCase: RegisterUseCase,

        private readonly loginUseCase: LoginUseCase,

        private readonly verifyOtpUseCase: VerifyOtpUseCase,

        private readonly resendOtpUseCase: ResendOtpUseCase,

        private readonly forgotPasswordUseCase: ForgotPasswordUseCase,

        private readonly resetPasswordUseCase: ResetPasswordUseCase,

        private readonly refreshTokenUseCase: RefreshTokenUseCase,

        private readonly logoutUseCase: LogoutUseCase
    ) {}


    // ========================================
    // Cookie configuration
    // ========================================

    private readonly cookieName = "refreshToken";

    private readonly cookieOptions = {
        httpOnly: true,

        secure: env.NODE_ENV === "production",

        sameSite: "strict" as const,

        path: "/api/v1/auth"
    };


    private setRefreshTokenCookie(
        res: Response,
        refreshToken: string
    ): void {

        res.cookie(
            this.cookieName,
            refreshToken,
            {
                ...this.cookieOptions,

                maxAge: env.REFRESH_TOKEN_TTL * 1000
            }
        );
    }


    private clearRefreshTokenCookie(
        res: Response
    ): void {

        res.clearCookie(
            this.cookieName,
            this.cookieOptions
        );
    }


    private getRefreshToken(
        req: Request
    ): string {

        const result = refreshTokenSchema.safeParse(
            req.cookies?.[this.cookieName]
        );

        if (!result.success) {

            throw new AppError(
                "Invalid or missing refresh token",
                "INVALID_REFRESH_TOKEN"
            );
        }

        return result.data;
    }


    // ========================================
    // Common registration method
    // ========================================

    private async register(
        req: Request,
        res: Response,
        role: RegistrationRole
    ): Promise<void> {

        const dto: RegisterRequestDTO = {

            name: req.body.name,

            email: req.body.email,

            phone: req.body.phone,

            password: req.body.password,

            confirmPassword: req.body.confirmPassword,

            role
        };

        const account =
            await this.registerUseCase.execute(dto);

        res.status(201).json({

            success: true,

            message:
                "Registration successful. Please verify your email.",

            data: account
        });
    }


    // ========================================
    // Register user
    // ========================================

    registerUser = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        await this.register(req, res, Role.USER);
    };


    // ========================================
    // Register vendor
    // ========================================

    registerVendor = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        await this.register(req, res, Role.VENDOR);
    };


    // ========================================
    // Register delivery agent
    // ========================================

    registerDeliveryAgent = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        await this.register(
            req,
            res,
            Role.DELIVERY_AGENT
        );
    };


    // ========================================
    // Login
    // ========================================

    login = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const dto: LoginRequestDTO = {

            email: req.body.email,

            password: req.body.password,

            role: req.body.role
        };

        const result =
            await this.loginUseCase.execute(dto);

        this.setRefreshTokenCookie(
            res,
            result.refreshToken
        );

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({

            success: true,

            message: "Login successful",

            data: {

                accessToken: result.accessToken,

                account: result.account
            }
        });
    };


    // ========================================
    // Verify OTP
    // ========================================

    verifyOtp = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const dto: VerifyOtpRequestDTO = {

            email: req.body.email,

            otp: req.body.otp
        };

        await this.verifyOtpUseCase.execute(dto);

        res.status(200).json({

            success: true,

            message: "Email verified successfully"
        });
    };


    // ========================================
    // Resend OTP
    // ========================================

    resendOtp = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const dto: ResendOtpRequestDTO = {

            email: req.body.email
        };

        await this.resendOtpUseCase.execute(dto);

        res.status(200).json({

            success: true,

            message:
                "If the account requires verification, an OTP will be sent."
        });
    };


    // ========================================
    // Forgot password
    // ========================================

    forgotPassword = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const dto: ForgotPasswordRequestDTO = {

            email: req.body.email
        };

        await this.forgotPasswordUseCase.execute(dto);

        res.status(200).json({

            success: true,

            message:
                "If an eligible account exists, a password reset OTP will be sent."
        });
    };


    // ========================================
    // Reset password
    // ========================================

    resetPassword = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const dto: ResetPasswordRequestDTO = {

            email: req.body.email,

            otp: req.body.otp,

            newPassword: req.body.newPassword,

            confirmPassword: req.body.confirmPassword
        };

        await this.resetPasswordUseCase.execute(dto);

        this.clearRefreshTokenCookie(res);

        res.status(200).json({

            success: true,

            message: "Password reset successfully"
        });
    };


    // ========================================
    // Refresh access token
    // ========================================

    refreshToken = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const refreshToken =
            this.getRefreshToken(req);

        const result =
            await this.refreshTokenUseCase.execute({
                refreshToken
            });

        this.setRefreshTokenCookie(
            res,
            result.refreshToken
        );

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({

            success: true,

            message: "Access token refreshed successfully",

            data: {

                accessToken: result.accessToken,

                account: result.account
            }
        });
    };


    // ========================================
    // Logout
    // ========================================

    logout = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const result = refreshTokenSchema.safeParse(
            req.cookies?.[this.cookieName]
        );

        if (result.success) {

            await this.logoutUseCase.execute({

                refreshToken: result.data
            });
        }

        this.clearRefreshTokenCookie(res);

        res.status(200).json({

            success: true,

            message: "Logout successful"
        });
    };
}