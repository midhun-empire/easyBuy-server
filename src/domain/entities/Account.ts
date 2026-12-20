import { AccountStatus } from "../enums/AccountStatus";
import { Role } from "@easybuy/common";


export interface Account {
    id: string;
    name: string;
    email: string;
    phone?: string;
    passwordHash: string;
    role: Role;
    status: AccountStatus;
    isEmailVerified: boolean;
    lastLoginAt?: Date;
    passwordChangedAt?: Date;
    approvedBy?: string | null;
    approvedAt?: Date | null;
    rejectedBy?: string | null;
    rejectedAt?: Date | null;
    rejectionReason?: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}