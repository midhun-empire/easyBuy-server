export type OtpPurpose =
    | "EMAIL_VERIFICATION"
    | "PASSWORD_RESET";

export interface IOtpService {
    generate(email: string, purpose: OtpPurpose ): Promise<string>;

    verify(email: string,  otp: string, purpose: OtpPurpose): Promise<boolean>;

    remove( email: string, purpose: OtpPurpose ): Promise<void>;
}