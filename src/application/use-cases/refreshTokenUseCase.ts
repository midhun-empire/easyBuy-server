import { inject, injectable } from "tsyringe";

import type {  RefreshTokenRequestDTO, RefreshTokenResponseDTO} from "../dto/authDto";

import type { IAccountRepository } from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";
import { AppError } from "../../domain/errors/AppError";

import type { ITokenService } from "../services/ITokenService";
import type { ISessionService } from "../services/ISessionService";

import { TOKENS } from "../../di/tokens";

@injectable()
export class RefreshTokenUseCase {

    constructor(
        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository,

        @inject(TOKENS.TokenService)
        private readonly tokenService: ITokenService,

        @inject(TOKENS.SessionService)
        private readonly sessionService: ISessionService
    ) {}

    async execute(  data: RefreshTokenRequestDTO): Promise<RefreshTokenResponseDTO> {

        const session =await this.sessionService.findByRefreshToken(   data.refreshToken );

        if (!session) {
            throw new AppError(
                "Invalid or expired refresh token",
                "INVALID_REFRESH_TOKEN"
            );
        }

        const account =  await this.accountRepository.findById(
                session.accountId
            );

        if (
            !account ||
            !account.isEmailVerified ||
            account.status !== AccountStatus.ACTIVE
        ) {
            await this.sessionService.revoke(
                session.id
            );

            throw new AppError(
                "Account is not active",
                "ACCOUNT_NOT_ACTIVE"
            );
        }

        const rotatedSession =  await this.sessionService.rotate(
                data.refreshToken
            );

        if (!rotatedSession) {
            throw new AppError(
                "Invalid or expired refresh token",
                "INVALID_REFRESH_TOKEN"
            );
        }

        const accessToken =  this.tokenService.generateAccessToken({
                sub: account.id,
                role: account.role,
                sid: rotatedSession.session.id
            });

        return {
            accessToken,
            refreshToken: rotatedSession.refreshToken,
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