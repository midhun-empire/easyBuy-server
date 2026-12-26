import type {
    CustomerAccount
} from "../../domain/repositories/IAdminCustomerRepository";

export interface BlockCustomerDTO {
    accountId: string;
    adminId: string;
    reason: string;
}

export interface UnblockCustomerDTO {
    accountId: string;
}

export interface CustomerResponseDTO {
    accountId: string;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    isEmailVerified: boolean;
    blockedAt: string | null;
    blockReason: string | null;
    createdAt: string;
    updatedAt: string;
}

export function toCustomerResponseDTO(
    account: CustomerAccount
): CustomerResponseDTO {

    return {
        accountId: account.accountId,
        name: account.name,
        email: account.email,
        phone: account.phone,
        status: account.status,
        isEmailVerified: account.isEmailVerified,
        blockedAt: account.blockedAt?.toISOString() ?? null,
        blockReason: account.blockReason,
        createdAt: account.createdAt.toISOString(),
        updatedAt: account.updatedAt.toISOString()
    };
}