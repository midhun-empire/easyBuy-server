import { injectable } from "tsyringe";

import type { HydratedDocument ,QueryFilter} from "mongoose";

import type { Account } from "../../domain/entities/Account";

import type { IAccountRepository, CreateAccountData} from "../../domain/repositories/IAccountRepository";

import { AccountStatus } from "../../domain/enums/AccountStatus";

import { AppError } from "../../domain/errors/AppError";

import { AccountModel } from "../database/models/AccountModel";
import { Role } from "@easybuy/common";



type AccountMongoDocument = HydratedDocument< InstanceType<typeof AccountModel> >

@injectable()

export class AccountRepository implements IAccountRepository {

    private toEntity( document: InstanceType<typeof AccountModel> ): Account {

        return {
            id: document._id.toString(),

            name: document.name,

            email: document.email,

            phone: document.phone,

            passwordHash: document.passwordHash,

            role: document.role,

            status: document.status,

            isEmailVerified: document.isEmailVerified,

            lastLoginAt: document.lastLoginAt,

            passwordChangedAt: document.passwordChangedAt,

            createdAt: document.createdAt,

            updatedAt: document.updatedAt,

            deletedAt: document.deletedAt
        };
    }

    async create(  data: CreateAccountData): Promise<Account> {

        try {

            const account = await AccountModel.create(data);

            return this.toEntity(account);

        } catch (error: unknown) {

            const mongoError = error as {
                code?: number;
                keyPattern?: Record<string, number>;
            };

            if (mongoError.code === 11000) {

                if (mongoError.keyPattern?.email) {

                    throw new AppError(
                        "Email already registered",
                        "EMAIL_ALREADY_EXISTS"
                    );
                }

                if (mongoError.keyPattern?.phone) {

                    throw new AppError(
                        "Phone number already registered",
                        "PHONE_ALREADY_EXISTS"
                    );
                }

                throw new AppError(
                    "Account already exists",
                    "ACCOUNT_ALREADY_EXISTS"
                );
            }

            throw error;
        }
    }

    async findById( id: string ): Promise<Account | null> {

        const account = await AccountModel
            .findOne({
                _id: id,
                deletedAt: null
            })
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;
    }



    async findByEmail( email: string): Promise<Account | null> {

        const account = await AccountModel
            .findOne({
                email,
                deletedAt: null
            })
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;
    }

    async findByPhone(phone: string ): Promise<Account | null> {

        const account = await AccountModel
            .findOne({
                phone,
                deletedAt: null
            })
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;
    }

    async updateContact(data: {
    accountId: string;
    type: "email" | "phone";
    newValue: string;
    originalValue: string;
    originalEmail: string;
    passwordHash: string;
}): Promise<Account | null> {

    const filter: QueryFilter<
        InstanceType<typeof AccountModel>
    > = {
        _id: data.accountId,

        role: Role.USER,

        status: AccountStatus.ACTIVE,

        isEmailVerified: true,

        email: data.originalEmail,

        passwordHash: data.passwordHash,

        deletedAt: null
    };

    if (data.type === "email") {

        filter.email = data.originalValue;

    } else {

        filter.phone = data.originalValue === ""
            ? { $in: [null, ""] }
            : data.originalValue;
    }

    const update = data.type === "email"

        ? {
            $set: {
                email: data.newValue
            }
        }

        : {
            $set: {
                phone: data.newValue
            }
        };

    try {

        const account = await AccountModel
            .findOneAndUpdate(
                filter,
                update,
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;

    } catch (error: unknown) {

        const mongoError = error as {
            code?: number;
            keyPattern?: Record<string, number>;
        };

        if (mongoError.code === 11000) {

            if (mongoError.keyPattern?.email) {

                throw new AppError(
                    "Email already registered",
                    "EMAIL_ALREADY_EXISTS"
                );
            }

            if (mongoError.keyPattern?.phone) {

                throw new AppError(
                    "Phone number already registered",
                    "PHONE_ALREADY_EXISTS"
                );
            }

            throw new AppError(
                "Contact information already exists",
                data.type === "email"
                    ? "EMAIL_ALREADY_EXISTS"
                    : "PHONE_ALREADY_EXISTS"
            );
        }

        throw error;
    }
}

    async verifyEmail( id: string, status:  | AccountStatus.ACTIVE  | AccountStatus.PENDING_APPROVAL  ): Promise<Account | null> {

        const account = await AccountModel.findOneAndUpdate(
                {
                    _id: id,

                    status:
                        AccountStatus.PENDING_VERIFICATION,

                    isEmailVerified: false,

                    deletedAt: null
                },
                {
                    $set: {
                        isEmailVerified: true,
                        status
                    }
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;
    }

    async updatePassword( id: string,passwordHash: string): Promise<void> {

        const result = await AccountModel.updateOne(
            {
                _id: id,
                deletedAt: null
            },
            {
                $set: {
                    passwordHash,
                    passwordChangedAt: new Date()
                }
            }
        );

        if (result.matchedCount === 0) {

            throw new AppError(
                "Account not found",
                "ACCOUNT_NOT_FOUND"
            );
        }
    }

    async updateLastLogin( id: string): Promise<void> {

        await AccountModel.updateOne(
            {
                _id: id,
                deletedAt: null
            },
            {
                $set: {
                    lastLoginAt: new Date()
                }
            }
        );
    }

    async updateStatus(
        id: string,
        expectedStatus: AccountStatus,
        newStatus: AccountStatus
    ): Promise<Account | null> {

        const account = await AccountModel
            .findOneAndUpdate(
                {
                    _id: id,
                    status: expectedStatus,
                    deletedAt: null
                },
                {
                    $set: {
                        status: newStatus
                    }
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            )
            .select("+passwordHash");

        return account
            ? this.toEntity(account)
            : null;
    }

    async softDelete(
        id: string
    ): Promise<void> {

        await AccountModel.updateOne(
            {
                _id: id,
                deletedAt: null
            },
            {
                $set: {
                    deletedAt: new Date(),

                    status:
                        AccountStatus.DEACTIVATED
                }
            }
        );

        
    }
}