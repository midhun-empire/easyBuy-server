import { Role } from "@easybuy/common";

import { AccountStatus } from "../enums/AccountStatus";


export type ApprovableRole =
    | Role.VENDOR
    | Role.DELIVERY_AGENT;


export interface ManagedAccount {

    id: string;

    name: string;

    email: string;

    phone?: string;

    role: ApprovableRole;

    status: AccountStatus;

    isEmailVerified: boolean;

    approvedBy?: string | null;

    approvedAt?: Date | null;

    rejectedBy?: string | null;

    rejectedAt?: Date | null;

    rejectionReason?: string | null;

    createdAt: Date;

    updatedAt: Date;

}


export interface AccountFilters {

    role: ApprovableRole;

    status?: AccountStatus;

    search?: string;

    page: number;

    limit: number;

}


export interface AccountListResult {

    accounts: ManagedAccount[];

    total: number;

}


export interface IAdminAccountRepository {

    findAccounts(
        filters: AccountFilters
    ): Promise<AccountListResult>;


    findById(
        accountId: string
    ): Promise<ManagedAccount | null>;


    approve(
        accountId: string,
        adminId: string
    ): Promise<ManagedAccount | null>;


    reject(
        accountId: string,
        adminId: string,
        reason: string
    ): Promise<ManagedAccount | null>;

}