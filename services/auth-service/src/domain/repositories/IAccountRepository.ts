import { Account } from "../entities/Account";
import { AccountStatus } from "../enums/AccountStatus";

export type CreateAccountData = Omit<
    Account,
    | "id"
    | "createdAt"
    | "updatedAt"
    | "deletedAt"
    | "lastLoginAt"
    | "passwordChangedAt"
>;

export interface IAccountRepository {

    create(data: CreateAccountData): Promise<Account>;

    findById(id: string): Promise<Account | null>;

    findByEmail(email: string): Promise<Account | null>;

    findByPhone(phone: string): Promise<Account | null>;

    verifyEmail(
        id: string,
        status: AccountStatus.ACTIVE | AccountStatus.PENDING_APPROVAL
    ): Promise<Account | null>;

    updatePassword(
        id: string,
        passwordHash: string
    ): Promise<void>;

    updateLastLogin(id: string): Promise<void>;

    updateStatus(
        id: string,
        expectedStatus: AccountStatus,
        newStatus: AccountStatus
    ): Promise<Account | null>;

    softDelete(id: string): Promise<void>;
    findByPhone(phone: string): Promise<Account | null>;

updateContact(data: {
    accountId: string;
    type: "email" | "phone";
    newValue: string;
    originalValue: string;
    originalEmail: string;
    passwordHash: string;
}): Promise<Account | null>;


}