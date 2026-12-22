import { inject, injectable } from "tsyringe";

import type { ResendOtpRequestDTO } from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";

import type { IOtpService } from "../services/IOtpService";
import type { IEmailService } from "../services/IEmailService";

import { TOKENS } from "../../di/tokens";

@injectable()
export class ResendOtpUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.OtpService)
        private readonly otpService: IOtpService,

        @inject(TOKENS.EmailService)
        private readonly emailService: IEmailService
    ) {}

    async execute( data: ResendOtpRequestDTO): Promise<void> {

        const email = data.email.trim().toLowerCase();

        const account =  await this.accountRepository.findByEmail(email);

        if (
            !account ||
            account.isEmailVerified ||
            account.status !== AccountStatus.PENDING_VERIFICATION
        ) {
            return;
        }

        const otp = await this.otpService.generate(
            email,
            "EMAIL_VERIFICATION"
        );

        await this.emailService.sendOtp(
            email,
            otp,
            "EMAIL_VERIFICATION"
        );
    }
}