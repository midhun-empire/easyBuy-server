import type { Request, Response } from "express";

import { injectable } from "tsyringe";

import { Role } from "@easybuy/common";

import { AppError } from "../../domain/errors/AppError";

import {
    RegisterUseCase
} from "../../application/use-cases/RegisterUseCase";

import {
    LoginUseCase
} from "../../application/use-cases/loginUseCase";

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

    refreshTokenSchema,

    sessionRoleSchema

} from "../validators/authValidator";

import {

    setRefreshCookie,

    getRefreshCookie,

    clearRefreshCookie

} from "../utils/authCookies";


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
    // Validate role-specific refresh token
    // ========================================

    private getRefreshToken(

        req: Request,

        role: Role

    ): string {


        const refreshToken =
            getRefreshCookie(req, role);


        const result =
            refreshTokenSchema.safeParse(refreshToken);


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


        await this.register(

            req,

            res,

            Role.USER

        );

    };


    // ========================================
    // Register vendor
    // ========================================

    registerVendor = async (

        req: Request,

        res: Response

    ): Promise<void> => {


        await this.register(

            req,

            res,

            Role.VENDOR

        );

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


        // Create refresh cookie based on account role

        setRefreshCookie(

            res,

            result.account.role,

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


        // Password reset must revoke sessions belonging
        // to the account whose password was changed.
        //
        // Do not clear every role's refresh cookie.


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


        // Validate requested role

        const { role } =
            sessionRoleSchema.parse(req.body);


        // Get refresh token belonging to this role

        const refreshToken =
            this.getRefreshToken(req, role);


        // Refresh the role-specific session

        const result =
            await this.refreshTokenUseCase.execute({

                refreshToken,

                role

            });


        // Additional defensive role validation

        if (result.account.role !== role) {

            throw new AppError(

                "Session role does not match",

                "INVALID_SESSION_ROLE"

            );

        }


        // Replace only this role's refresh cookie

        setRefreshCookie(

            res,

            role,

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


        // Validate requested role

        const { role } =
            sessionRoleSchema.parse(req.body);


        // Get only the requested role's cookie

        const refreshToken =
            getRefreshCookie(req, role);


        const result =
            refreshTokenSchema.safeParse(refreshToken);


        // Revoke only this role's session

        if (result.success) {

            await this.logoutUseCase.execute({

                refreshToken: result.data,

                role

            });

        }


        // Clear only the requested role's cookie

        clearRefreshCookie(res, role);


        res.setHeader("Cache-Control", "no-store");


        res.status(200).json({

            success: true,

            message: "Logout successful"

        });

    };

}