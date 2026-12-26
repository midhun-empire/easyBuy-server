import { inject, injectable } from "tsyringe";

import type {
    LogoutRequestDTO
} from "../dto/authDto";

import type {
    ISessionService
} from "../services/ISessionService";

import type {
    IAccountRepository
} from "../../domain/repositories/IAccountRepository";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";


@injectable()
export class LogoutUseCase {

    constructor(

        @inject(TOKENS.SessionService)
        private readonly sessionService: ISessionService,

        @inject(TOKENS.AccountRepository)
        private readonly accountRepository: IAccountRepository

    ) {}


    async execute(
        data: LogoutRequestDTO
    ): Promise<void> {


     

        const session =
            await this.sessionService.findByRefreshToken(
                data.refreshToken
            );



        if (!session) {

            return;

        }


        

        const account =
            await this.accountRepository.findById(
                session.accountId
            );


        

        if (!account) {

            await this.sessionService.revoke(
                session.id
            );

            return;

        }


       

        if (account.role !== data.role) {

            throw new AppError(
                "Session role does not match",
                "INVALID_SESSION_ROLE"
            );

        }


       

        await this.sessionService.revoke(
            session.id
        );

    }

}