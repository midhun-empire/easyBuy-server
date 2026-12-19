import { inject, injectable } from "tsyringe";

import type { ResetPasswordRequestDTO } from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import type { IHashService } from "../services/IHashService";
import type { IOtpService } from "../services/IOtpService";
import type { ISessionService } from "../services/ISessionService";

import { TOKENS } from "../../di/tokens";

@injectable()
export class ResetPasswordUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.HashService)
        private readonly hashService: IHashService,

        @inject(TOKENS.OtpService)
        private readonly otpService: IOtpService,

        @inject(TOKENS.SessionService)
        private readonly sessionService: ISessionService
    ) {}

    async execute(  data: ResetPasswordRequestDTO): Promise<void> {

        const email = data.email.trim().toLowerCase();

        if (data.newPassword !== data.confirmPassword) {
            throw new AppError(
                "Passwords do not match",
                "PASSWORD_MISMATCH"
            );
        }

        const account = await this.accountRepository.findByEmail(email);

        if (
            !account ||
            !account.isEmailVerified ||
            account.status !== AccountStatus.ACTIVE
        ) {
            throw new AppError(
                "Invalid password reset request",
                "INVALID_RESET_REQUEST"
            );
        }

        const isValid = await this.otpService.verify(
            email,
            data.otp,
            "PASSWORD_RESET"
        );

        if (!isValid) {
            throw new AppError(
                "Invalid or expired OTP",
                "INVALID_OTP"
            );
        }

        const passwordHash =  await this.hashService.hash(data.newPassword);

        await this.accountRepository.updatePassword(
            account.id,
            passwordHash
        );

        await this.sessionService.revokeAll(
            account.id
        );
    }
}