import { injectable, inject } from "tsyringe";
import { createHmac } from "node:crypto";

import { Role } from "@easybuy/common";

import type {
    VerifyContactChangeDTO
} from "../dto/contactChangeDto";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

import type {
    IContactChangeService
} from "../services/IContactChangeService";

import type {
    IEventPublisher
} from "../services/IEventPublisher";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";
import { env } from "../../infrastructure/config/env";

@injectable()
export class VerifyContactChangeUseCase {

    constructor(

        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.ContactChangeService)
        private readonly contactChangeService: IContactChangeService,

        @inject(TOKENS.EventPublisher)
        private readonly eventPublisher: IEventPublisher

    ) {}

    async execute(data: VerifyContactChangeDTO) {

        const challenge = await this.contactChangeService.verify(
            data,
            data.requestId,
            data.otp
        );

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
                "Account is not active",
                "ACCOUNT_NOT_ACTIVE"
            );
        }

        const passwordVersion = createHmac(
            "sha256",
            env.OTP_SECRET
        )
            .update(account.passwordHash)
            .digest("hex");

        const currentValue = data.type === "email"
            ? account.email
            : account.phone ?? "";

        if (
            account.email !== challenge.originalEmail ||
            currentValue !== challenge.originalValue ||
            passwordVersion !== challenge.passwordVersion
        ) {
            throw new AppError(
                "Account information changed. Start a new request.",
                "CONTACT_CHANGE_CONFLICT"
            );
        }

        const existingAccount = data.type === "email"

            ? await this.accountRepository.findByEmail(
                challenge.newValue
            )

            : await this.accountRepository.findByPhone(
                challenge.newValue
            );

        if (
            existingAccount &&
            existingAccount.id !== account.id
        ) {
            throw new AppError(
                "Contact information already exists",
                data.type === "email"
                    ? "EMAIL_ALREADY_EXISTS"
                    : "PHONE_ALREADY_EXISTS"
            );
        }

        const updatedAccount =
            await this.accountRepository.updateContact({
                accountId: account.id,
                type: data.type,
                newValue: challenge.newValue,
                originalValue: challenge.originalValue,
                originalEmail: challenge.originalEmail,
                passwordHash: account.passwordHash
            });

        if (!updatedAccount) {

            throw new AppError(
                "Account information changed. Try again.",
                "CONTACT_CHANGE_CONFLICT"
            );
        }

        const routingKey = data.type === "email"

            ? "auth.account.email_updated"

            : "auth.account.phone_updated";

        const updatedAt =
            updatedAccount.updatedAt.toISOString();

        await this.eventPublisher.publish(
            routingKey,
            {
                accountId: updatedAccount.id,
                role: updatedAccount.role,
                ...(data.type === "email"
                    ? { email: updatedAccount.email }
                    : { phone: updatedAccount.phone }),
                updatedAt
            }
        );

        return {
            type: data.type,
            value: challenge.newValue,
            updatedAt
        };
    }
}