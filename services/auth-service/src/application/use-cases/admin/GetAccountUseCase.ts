import { inject, injectable } from "tsyringe";

import type {
    IAdminAccountRepository
} from "../../../domain/repositories/IAdminAccountRepository";

import type {
    GetAccountDto
} from "../../dto/adminAccountDto";

import { AppError } from "../../../domain/errors/AppError";

import { TOKENS } from "../../../di/tokens";


@injectable()
export class GetAccountUseCase {

    constructor(

        @inject(TOKENS.AdminAccountRepository)
        private readonly accountRepository:
            IAdminAccountRepository

    ) {}


    async execute(dto: GetAccountDto) {

        const account =
            await this.accountRepository.findById(
                dto.accountId
            );


        if (!account) {

            throw new AppError(
                "Account not found",
                "ACCOUNT_NOT_FOUND"
            );

        }


        return account;

    }

}