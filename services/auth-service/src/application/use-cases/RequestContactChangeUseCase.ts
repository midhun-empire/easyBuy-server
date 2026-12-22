import { injectable, inject } from "tsyringe";
import { createHmac } from "node:crypto";

import { Role } from "@easybuy/common";

import type {
    RequestContactChangeDTO
} from "../dto/contactChangeDto";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

import type { IHashService } from "../services/IHashService";
import type { IEmailService } from "../services/IEmailService";

import type {
    IContactChangeService
} from "../services/IContactChangeService";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";
import { env } from "../../infrastructure/config/env";

@injectable()
export class RequestContactChangeUseCase {

    constructor(

        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.HashService)
        private readonly hashService: IHashService,

        @inject(TOKENS.EmailService)
        private readonly emailService: IEmailService,

        @inject(TOKENS.ContactChangeService)
        private readonly contactChangeService: IContactChangeService

    ) {}

    async execute(data: RequestContactChangeDTO) {

        const account = await this.accountRepository.findById(
            data.accountId
        );

        if (
            !account ||
            account.role !== Role.USER ||
            account.status !== AccountStatus.ACTIVE ||
            !account.isEmailVerified
        ) {
            throw new AppError(
                "Account is not eligible for contact changes",
                "ACCOUNT_NOT_ACTIVE"
            );
        }

        const validPassword = await this.hashService.compare(
            data.currentPassword,
            account.passwordHash
        );

        if (!validPassword) {

            throw new AppError(
                "Incorrect current password",
                "INVALID_CURRENT_PASSWORD"
            );
        }

        const newValue = data.type === "email"
            ? data.newValue.trim().toLowerCase()
            : data.newValue.trim();

        const originalValue = data.type === "email"
            ? account.email
            : account.phone ?? "";

        if (originalValue === newValue) {

            throw new AppError(
                "New contact information must be different",
                "CONTACT_VALUE_UNCHANGED"
            );
        }

        const existingAccount = data.type === "email"

            ? await this.accountRepository.findByEmail(newValue)

            : await this.accountRepository.findByPhone(newValue);

        if (
            existingAccount &&
            existingAccount.id !== account.id
        ) {
            throw new AppError(
                `${data.type === "email" ? "Email" : "Phone number"} already exists`,
                data.type === "email"
                    ? "EMAIL_ALREADY_EXISTS"
                    : "PHONE_ALREADY_EXISTS"
            );
        }

        const destinationEmail = data.type === "email"
            ? newValue
            : account.email;

        const passwordVersion = createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(account.passwordHash)
            .digest("hex");

        const result = await this.contactChangeService.create({
            accountId: account.id,
            sessionId: data.sessionId,
            type: data.type,
            newValue,
            destinationEmail,
            originalEmail: account.email,
            originalValue,
            passwordVersion
        });

        try {

            await this.emailService.sendOtp(
                destinationEmail,
                result.otp,
                "EMAIL_VERIFICATION"
            );

        } catch {

            throw new AppError(
                "Unable to send verification email. Please try again after the cooldown.",
                "OTP_DELIVERY_FAILED"
            );
        }

        return result.response;
    }
}