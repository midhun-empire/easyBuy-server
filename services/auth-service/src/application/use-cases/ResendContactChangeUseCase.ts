import { injectable, inject } from "tsyringe";
import { createHmac } from "node:crypto";

import { Role } from "@easybuy/common";

import type {
    ResendContactChangeDTO
} from "../dto/contactChangeDto";

import type {
    IContactChangeService
} from "../services/IContactChangeService";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

import type { IEmailService } from "../services/IEmailService";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";
import { env } from "../../infrastructure/config/env";

@injectable()
export class ResendContactChangeUseCase {

    constructor(

        @inject(TOKENS.ContactChangeService)
        private readonly contactChangeService: IContactChangeService,

        @inject(TOKENS.EmailService)
        private readonly emailService: IEmailService,

        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository

    ) {}

    async execute(data: ResendContactChangeDTO) {

        const challenge = await this.contactChangeService.get(
            data,
            data.requestId
        );

        const account = await this.accountRepository.findById(
            data.accountId
        );

        if (
            !account ||
            account.role !== Role.USER ||
            account.status !== AccountStatus.ACTIVE ||
            !account.isEmailVerified ||
            account.email !== challenge.originalEmail ||
            (data.type === "phone" &&
                (account.phone ?? "") !== challenge.originalValue)
        ) {
            throw new AppError(
                "Start a new verification request",
                "CONTACT_CHANGE_CONFLICT"
            );
        }

        const passwordVersion = createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(account.passwordHash)
            .digest("hex");

        if (passwordVersion !== challenge.passwordVersion) {

            throw new AppError(
                "Start a new verification request",
                "CONTACT_CHANGE_CONFLICT"
            );
        }

        const result = await this.contactChangeService.resend(
            data,
            data.requestId
        );

        try {

            await this.emailService.sendOtp(
                result.challenge.destinationEmail,
                result.otp,
                "EMAIL_VERIFICATION"
            );

        } catch {

            throw new AppError(
                "Unable to send OTP. Please try again later.",
                "OTP_DELIVERY_FAILED"
            );
        }

        return result.response;
    }
}