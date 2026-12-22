import { inject, injectable } from "tsyringe";
import { Role } from "@easybuy/common";

import type { VerifyOtpRequestDTO } from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import type { IOtpService } from "../services/IOtpService";
import type { IEventPublisher } from "../services/IEventPublisher";

import { TOKENS } from "../../di/tokens";

@injectable()
export class VerifyOtpUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.OtpService)
        private readonly otpService: IOtpService,

        @inject(TOKENS.EventPublisher)
        private readonly eventPublisher: IEventPublisher
    ) {}

    async execute( data: VerifyOtpRequestDTO ): Promise<void> {

        const email = data.email.trim().toLowerCase();

        const account =  await this.accountRepository.findByEmail(email);

        if (
            !account ||
            account.status !== AccountStatus.PENDING_VERIFICATION
        ) {
            throw new AppError(
                "Invalid verification request",
                "INVALID_VERIFICATION_REQUEST"
            );
        }

        const isValid = await this.otpService.verify(
            email,
            data.otp,
            "EMAIL_VERIFICATION"
        );

        if (!isValid) {
            throw new AppError(
                "Invalid or expired OTP",
                "INVALID_OTP"
            );
        }

        const requiresApproval =
            account.role === Role.VENDOR ||
            account.role === Role.DELIVERY_AGENT;

        const newStatus = requiresApproval
            ? AccountStatus.PENDING_APPROVAL
            : AccountStatus.ACTIVE;

        const updatedAccount = await this.accountRepository.verifyEmail(
                account.id,
                newStatus
            );

        if (!updatedAccount) {
            throw new AppError(
                "Account verification failed",
                "VERIFICATION_FAILED"
            );
        }

        await this.eventPublisher.publish(
            "auth.account.verified",
            {
                accountId: updatedAccount.id,
                name: updatedAccount.name,
                email: updatedAccount.email,
                phone: updatedAccount.phone,
                role: updatedAccount.role,
                status: updatedAccount.status
            }
        );
    }
}