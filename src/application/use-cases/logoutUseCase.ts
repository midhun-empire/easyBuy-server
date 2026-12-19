import { inject, injectable } from "tsyringe";

import type { LogoutRequestDTO } from "../dto/authDto";

import type { ISessionService } from "../services/ISessionService";

import { TOKENS } from "../../di/tokens";

@injectable()
export class LogoutUseCase {

    constructor(
        @inject(TOKENS.SessionService)
        private readonly sessionService: ISessionService
    ) {}

    async execute( data: LogoutRequestDTO ): Promise<void> {

        const session =
            await this.sessionService.findByRefreshToken(
                data.refreshToken
            );

        if (!session) {
            return;
        }

        await this.sessionService.revoke(
            session.id
        );
    }
}