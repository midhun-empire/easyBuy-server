import {injectable, inject} from "tsyringe";
import { Role } from "@easybuy/common";

import type { RegisterRequestDTO,RegisterResponseDTO} from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import type { IHashService } from "../services/IHashService";
import type { IOtpService } from "../services/IOtpService";
import type { IEmailService } from "../services/IEmailService";
import {TOKENS} from "../../di/tokens";


@injectable()
export class RegisterUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.HashService)
        private readonly hashService: IHashService,

        @inject(TOKENS.OtpService)
        private readonly otpService: IOtpService,

        @inject(TOKENS.EmailService)
        private readonly emailService: IEmailService
    ) {}

    async execute(data: RegisterRequestDTO ): Promise<RegisterResponseDTO> {

        const email = data.email.trim().toLowerCase();
        const phone = data.phone.trim();

        const allowedRoles: Role[] = [
            Role.USER,
            Role.VENDOR,
            Role.DELIVERY_AGENT
        ];

        if (!allowedRoles.includes(data.role)) {
            throw new AppError(
                "Invalid registration role",
                "INVALID_ROLE"
            );
        }

        if (data.password !== data.confirmPassword) {
            throw new AppError(
                "Passwords do not match",
                "PASSWORD_MISMATCH"
            );
        }

        const existingEmail =
            await this.accountRepository.findByEmail(email);

        if (existingEmail) {
            throw new AppError(
                "Email already registered",
                "EMAIL_ALREADY_EXISTS"
            );
        }

        const existingPhone =
            await this.accountRepository.findByPhone(phone);

        if (existingPhone) {
            throw new AppError(
                "Phone number already registered",
                "PHONE_ALREADY_EXISTS"
            );
        }

        const passwordHash = await this.hashService.hash(data.password);

        const account = await this.accountRepository.create({
                name: data.name.trim(),
                email,
                phone,
                passwordHash,
                role: data.role,
                status: AccountStatus.PENDING_VERIFICATION,
                isEmailVerified: false
            });

        const otp = await this.otpService.generate(
            email,
            "EMAIL_VERIFICATION"
        );

        await this.emailService.sendOtp(
            email,
            otp,
            "EMAIL_VERIFICATION"
        );

        return {
            id: account.id,
            name: account.name,
            email: account.email,
            role: account.role,
            status: account.status
        };
    }
}