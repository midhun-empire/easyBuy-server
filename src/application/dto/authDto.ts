import { Role } from "@easybuy/common";
import { AccountStatus } from "../../domain/enums/AccountStatus";



export interface RegisterRequestDTO {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    role: Role.USER | Role.VENDOR | Role.DELIVERY_AGENT;
}



export interface LoginRequestDTO {
    email: string;
    password: string;
    role: Role;
}



export interface VerifyOtpRequestDTO {
    email: string;
    otp: string;
}


export interface ResendOtpRequestDTO {
    email: string;
}


export interface ForgotPasswordRequestDTO {
    email: string;
}



export interface ResetPasswordRequestDTO {
    email: string;
    otp: string;
    newPassword: string;
    confirmPassword: string;
}



export interface RefreshTokenRequestDTO {
    refreshToken: string;
    role: Role;
}



export interface LogoutRequestDTO {
    refreshToken: string;
    role: Role;
}









export interface AccountResponseDTO {
    id: string;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
}


export type RegisterResponseDTO = AccountResponseDTO;



export interface LoginResponseDTO {
    accessToken: string;
    refreshToken: string;
    account: AccountResponseDTO;
}


export type RefreshTokenResponseDTO = LoginResponseDTO;