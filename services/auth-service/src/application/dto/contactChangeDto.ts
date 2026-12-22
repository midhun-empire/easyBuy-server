export type ContactChangeType = "email" | "phone";

export interface ContactChangeContext {
    accountId: string;
    sessionId: string;
    type: ContactChangeType;
}

export interface RequestContactChangeDTO
    extends ContactChangeContext {
    newValue: string;
    currentPassword: string;
}

export interface VerifyContactChangeDTO
    extends ContactChangeContext {
    requestId: string;
    otp: string;
}

export interface ResendContactChangeDTO
    extends ContactChangeContext {
    requestId: string;
}

export interface ContactChangeChallenge
    extends ContactChangeContext {
    requestId: string;
    newValue: string;
    destinationEmail: string;
    originalEmail: string;
    originalValue: string;
    passwordVersion: string;
}

export interface ContactChangeResponseDTO {
    requestId: string;
    expiresIn: number;
    resendAfter: number;
}

export interface VerifyContactChangeResponseDTO {
    type: ContactChangeType;
    value: string;
    updatedAt: string;
}