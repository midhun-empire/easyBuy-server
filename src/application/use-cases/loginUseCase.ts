
import { inject, injectable } from "tsyringe";

import type {
    LoginRequestDTO,
    LoginResponseDTO
} from "../dto/authDto";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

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


        // 1. Normalize email

        const email = data.email.trim().toLowerCase();


        // 2. Find account

        const account =
            await this.accountRepository.findByEmail(email);
 



        // 3. Validate account and role

        if (!account || account.role !== data.role) {

            throw new AppError(
                "Invalid email or password",
                "INVALID_CREDENTIALS"
            );

        }


        // 4. Validate password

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


        // 5. Check email verification

        if (!account.isEmailVerified) {

            throw new AppError(
                "Please verify your email",
                "EMAIL_NOT_VERIFIED"
            );

        }


        // 6. Check account approval status

        switch (account.status) {

            case AccountStatus.PENDING_VERIFICATION:

                throw new AppError(
                    "Please verify your email",
                    "EMAIL_NOT_VERIFIED"
                );


            case AccountStatus.PENDING_APPROVAL:

                throw new AppError(
                    "Your account is awaiting admin approval",
                    "ACCOUNT_PENDING_APPROVAL"
                );


            case AccountStatus.REJECTED:

                throw new AppError(
                    "Your account application has been rejected",
                    "ACCOUNT_REJECTED"
                );


            case AccountStatus.BLOCKED:

                throw new AppError(
                    "Your account has been blocked. Contact support.",
                    "ACCOUNT_BLOCKED"
                );


            case AccountStatus.DEACTIVATED:

                throw new AppError(
                    "Your account has been deactivated",
                    "ACCOUNT_DEACTIVATED"
                );


            case AccountStatus.ACTIVE:

                break;


            default:

                throw new AppError(
                    "Account is not active",
                    "ACCOUNT_NOT_ACTIVE"
                );

        }


        // 7. Create Redis session

        const { session, refreshToken } =
            await this.sessionService.create(account.id);


        // 8. Generate access token

        const accessToken =
            this.tokenService.generateAccessToken({

                sub: account.id,

                role: account.role,

                sid: session.id

            });


        // 9. Update last login

        await this.accountRepository.updateLastLogin(
            account.id
        );


        // 10. Return authentication response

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
