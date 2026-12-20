import { inject, injectable } from "tsyringe";

import type {
    RefreshTokenRequestDTO,
    RefreshTokenResponseDTO
} from "../dto/authDto";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

import {
    AccountStatus
} from "../../domain/enums/AccountStatus";

import { AppError } from "../../domain/errors/AppError";

import type {
    ITokenService
} from "../services/ITokenService";

import type {
    ISessionService
} from "../services/ISessionService";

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


    async execute(
        data: RefreshTokenRequestDTO
    ): Promise<RefreshTokenResponseDTO> {


        // 1. Find existing session

        const session =
            await this.sessionService.findByRefreshToken(
                data.refreshToken
            );


        if (!session) {

            throw new AppError(
                "Invalid or expired refresh token",
                "INVALID_REFRESH_TOKEN"
            );

        }


        // 2. Retrieve account

        const account =
            await this.accountRepository.findById(
                session.accountId
            );


        if (!account) {

            await this.sessionService.revoke(
                session.id
            );

            throw new AppError(
                "Invalid or expired refresh token",
                "INVALID_REFRESH_TOKEN"
            );

        }


        // 3. Validate session role

        if (account.role !== data.role) {

            throw new AppError(
                "Session role does not match",
                "INVALID_SESSION_ROLE"
            );

        }


        // 4. Validate account status

        if (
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


        // 5. Rotate refresh token

        const rotatedSession =
            await this.sessionService.rotate(
                data.refreshToken
            );


        if (!rotatedSession) {

            throw new AppError(
                "Invalid or expired refresh token",
                "INVALID_REFRESH_TOKEN"
            );

        }


        // 6. Generate new access token

        const accessToken =
            this.tokenService.generateAccessToken({

                sub: account.id,

                role: account.role,

                sid: rotatedSession.session.id

            });


        // 7. Return updated credentials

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