import { AccountStatus } from "../enums/AccountStatus";

export interface CustomerAccount {
    accountId: string;
    name: string;
    email: string;
    phone: string | null;
    status: AccountStatus;
    isEmailVerified: boolean;
    blockedAt: Date | null;
    blockReason: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface ListCustomersFilter {
    page: number;
    limit: number;
    search?: string;
    status?: AccountStatus;
}

export interface CustomerListResult {
    customers: CustomerAccount[];
    total: number;
}

export interface CustomerStatistics {
    total: number;
    active: number;
    blocked: number;
}

export interface IAdminCustomerRepository {

    findAll(
        filter: ListCustomersFilter
    ): Promise<CustomerListResult>;

    findById(
        accountId: string
    ): Promise<CustomerAccount | null>;

    getStatistics(): Promise<CustomerStatistics>;

    block(
        accountId: string,
        adminId: string,
        reason: string
    ): Promise<CustomerAccount | null>;

    unblock(
        accountId: string
    ): Promise<CustomerAccount | null>;
}