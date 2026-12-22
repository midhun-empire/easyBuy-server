import type { OtpPurpose } from "./IOtpService";

export interface IEmailService {
    sendOtp(email: string,otp: string,purpose: OtpPurpose ): Promise<void>;
}