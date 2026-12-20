import { inject, injectable } from "tsyringe";

import type {
    IAdminAccountRepository
} from "../../../domain/repositories/IAdminAccountRepository";

import type {
    ApproveAccountDto
} from "../../dto/adminAccountDto";

import {
    AccountStatus
} from "../../../domain/enums/AccountStatus";

import { AppError } from "../../../domain/errors/AppError";

import { TOKENS } from "../../../di/tokens";


@injectable()
export class ApproveAccountUseCase {

    constructor(

        @inject(TOKENS.AdminAccountRepository)
        private readonly accountRepository:
            IAdminAccountRepository

    ) {}


    async execute(dto: ApproveAccountDto) {

        const account =
            await this.accountRepository.findById(
                dto.accountId
            );


        // Check whether account exists

        if (!account) {

            throw new AppError(
                "Account not found",
                "ACCOUNT_NOT_FOUND"
            );

        }


        // Email must be verified

        if (!account.isEmailVerified) {

            throw new AppError(
                "Account email is not verified",
                "EMAIL_NOT_VERIFIED"
            );

        }


        // Repeated approval is harmless

        if (account.status === AccountStatus.ACTIVE) {

            return account;

        }


        // Only pending accounts can be approved

        if (
            account.status !==
            AccountStatus.PENDING_APPROVAL
        ) {

            throw new AppError(
                "Account is not pending approval",
                "INVALID_ACCOUNT_STATUS"
            );

        }


        // Update account

        const approvedAccount =
            await this.accountRepository.approve(

                dto.accountId,

                dto.adminId

            );


        if (!approvedAccount) {

            throw new AppError(
                "Account status changed. Please try again.",
                "ACCOUNT_STATUS_CONFLICT"
            );

        }


        return approvedAccount;

    }

}