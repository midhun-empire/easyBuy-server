import { inject, injectable } from "tsyringe";

import type {
    IAdminAccountRepository
} from "../../../domain/repositories/IAdminAccountRepository";

import type {
    RejectAccountDto
} from "../../dto/adminAccountDto";

import {
    AccountStatus
} from "../../../domain/enums/AccountStatus";

import { AppError } from "../../../domain/errors/AppError";

import { TOKENS } from "../../../di/tokens";


@injectable()
export class RejectAccountUseCase {

    constructor(

        @inject(TOKENS.AdminAccountRepository)
        private readonly accountRepository:
            IAdminAccountRepository

    ) {}


    async execute(dto: RejectAccountDto) {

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


        if (
            account.status !==
            AccountStatus.PENDING_APPROVAL
        ) {

            throw new AppError(
                "Only pending accounts can be rejected",
                "INVALID_ACCOUNT_STATUS"
            );

        }


        const reason = dto.reason.trim();


        if (reason.length < 5 || reason.length > 500) {

            throw new AppError(
                "Provide a valid rejection reason",
                "INVALID_REJECTION_REASON"
            );

        }


        const rejectedAccount =
            await this.accountRepository.reject(

                dto.accountId,

                dto.adminId,

                reason

            );


        if (!rejectedAccount) {

            throw new AppError(
                "Account status changed. Please try again.",
                "ACCOUNT_STATUS_CONFLICT"
            );

        }


        return rejectedAccount;

    }

}