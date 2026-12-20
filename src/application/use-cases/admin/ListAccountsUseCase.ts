import { inject, injectable } from "tsyringe";

import type {
    IAdminAccountRepository
} from "../../../domain/repositories/IAdminAccountRepository";

import type {
    ListAccountsDto,
    ListAccountsResponseDto
} from "../../dto/adminAccountDto";

import { TOKENS } from "../../../di/tokens";


@injectable()
export class ListAccountsUseCase {

    constructor(

        @inject(TOKENS.AdminAccountRepository)
        private readonly accountRepository:
            IAdminAccountRepository

    ) {}


    async execute(
        dto: ListAccountsDto
    ): Promise<ListAccountsResponseDto> {

        const result =
            await this.accountRepository.findAccounts(dto);


        return {

            accounts: result.accounts,

            pagination: {

                page: dto.page,

                limit: dto.limit,

                total: result.total,

                totalPages: Math.ceil(
                    result.total / dto.limit
                )

            }

        };

    }

}