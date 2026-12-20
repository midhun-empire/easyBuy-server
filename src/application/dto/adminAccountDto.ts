import type {
    AccountFilters,
    ManagedAccount
} from "../../domain/repositories/IAdminAccountRepository";


export type ListAccountsDto = AccountFilters;


export interface GetAccountDto {

    accountId: string;

}


export interface ApproveAccountDto {

    accountId: string;

    adminId: string;

}


export interface RejectAccountDto {

    accountId: string;

    adminId: string;

    reason: string;

}


export interface ListAccountsResponseDto {

    accounts: ManagedAccount[];

    pagination: {

        page: number;

        limit: number;

        total: number;

        totalPages: number;

    };

}