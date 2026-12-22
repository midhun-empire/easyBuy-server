import type {
    ContactChangeChallenge,
    ContactChangeContext,
    ContactChangeResponseDTO
} from "../dto/contactChangeDto";

export interface IContactChangeService {

    create(
        challenge: Omit<ContactChangeChallenge, "requestId">
    ): Promise<{
        challenge: ContactChangeChallenge;
        otp: string;
        response: ContactChangeResponseDTO;
    }>;

    get(
        context: ContactChangeContext,
        requestId: string
    ): Promise<ContactChangeChallenge>;

    verify(
        context: ContactChangeContext,
        requestId: string,
        otp: string
    ): Promise<ContactChangeChallenge>;

    resend(
        context: ContactChangeContext,
        requestId: string
    ): Promise<{
        challenge: ContactChangeChallenge;
        otp: string;
        response: ContactChangeResponseDTO;
    }>;
}