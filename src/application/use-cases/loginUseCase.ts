import { inject, injectable } from "tsyringe";

import type {
    LoginRequestDTO,
    LoginResponseDTO
} from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import type { IHashService } from "../services/IHashService";
import type { ITokenService } from "../services/ITokenService";
import type { ISessionService } from "../services/ISessionService";

import { TOKENS } from "../../di/tokens";

@injectable()
export class LoginUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.HashService)
        private readonly hashService: IHashService,

        @inject(TOKENS.TokenService)
        private readonly tokenService: ITokenService,

        @inject(TOKENS.SessionService)
        private readonly sessionService: ISessionService
    ) {}

    async execute(
        data: LoginRequestDTO
    ): Promise<LoginResponseDTO> {

        const email = data.email.trim().toLowerCase();

        const account = await this.accountRepository.findByEmail(email);

        if (!account || account.role !== data.role) {
            throw new AppError(
                "Invalid email or password",
                "INVALID_CREDENTIALS"
            );
        }

        const isPasswordValid =
            await this.hashService.compare(
                data.password,
                account.passwordHash
            );

        if (!isPasswordValid) {
            throw new AppError(
                "Invalid email or password",
                "INVALID_CREDENTIALS"
            );
        }

        if (!account.isEmailVerified) {
            throw new AppError(
                "Please verify your email",
                "EMAIL_NOT_VERIFIED"
            );
        }

        if (account.status !== AccountStatus.ACTIVE) {
            throw new AppError(
                "Account is not active",
                "ACCOUNT_NOT_ACTIVE"
            );
        }
        console.log("[LOGIN] Password verification successful");

        await this.accountRepository.updateLastLogin(
            account.id
        );
        console.log("[LOGIN] Last login updated");

console.log("[LOGIN] Creating Redis session...");

        const { session, refreshToken } =
            await this.sessionService.create(account.id);

            console.log("[LOGIN] Redis session created");

console.log("[LOGIN] Generating JWT access token...");

        const accessToken =
            this.tokenService.generateAccessToken({
                sub: account.id,
                role: account.role,
                sid: session.id
            });

            console.log("[LOGIN] JWT generated successfully");

        return {
            accessToken,
            refreshToken,
            account: {
                id: account.id,
                name: account.name,
                email: account.email,
                role: account.role,
                status: account.status
            }
        };
    }
}