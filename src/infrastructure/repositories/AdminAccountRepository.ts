
import { injectable } from "tsyringe";

import { Types } from "mongoose";

import { Role } from "@easybuy/common";

import {
    AccountStatus
} from "../../domain/enums/AccountStatus";

import type {
    IAdminAccountRepository,
    ManagedAccount,
    AccountFilters,
    AccountListResult,
    ApprovableRole
} from "../../domain/repositories/IAdminAccountRepository";

import { AccountModel } from "../database/models/AccountModel";


const manageableRoles = [

    Role.VENDOR,

    Role.DELIVERY_AGENT

];


const accountProjection = [

    "_id",
    "name",
    "email",
    "phone",
    "role",
    "status",
    "isEmailVerified",
    "approvedBy",
    "approvedAt",
    "rejectedBy",
    "rejectedAt",
    "rejectionReason",
    "createdAt",
    "updatedAt"

].join(" ");


interface AccountRecord {

    _id: unknown;

    name: string;

    email: string;

    phone?: string | null;

    role: string;

    status: string;

    isEmailVerified: boolean;

    approvedBy?: string | null;

    approvedAt?: Date | null;

    rejectedBy?: string | null;

    rejectedAt?: Date | null;

    rejectionReason?: string | null;

    createdAt: Date;

    updatedAt: Date;

}


@injectable()
export class AdminAccountRepository
    implements IAdminAccountRepository {


    private toAccount(
        document: AccountRecord
    ): ManagedAccount {

        return {

            id: String(document._id),

            name: document.name,

            email: document.email,

            phone: document.phone ?? undefined,

            role: document.role as ApprovableRole,

            status: document.status as AccountStatus,

            isEmailVerified: document.isEmailVerified,

            approvedBy: document.approvedBy ?? null,

            approvedAt: document.approvedAt ?? null,

            rejectedBy: document.rejectedBy ?? null,

            rejectedAt: document.rejectedAt ?? null,

            rejectionReason:
                document.rejectionReason ?? null,

            createdAt: document.createdAt,

            updatedAt: document.updatedAt

        };

    }


    // List vendor and delivery agent accounts

    async findAccounts(
        filters: AccountFilters
    ): Promise<AccountListResult> {

        const query = {

            role: filters.role,

            deletedAt: null,

            ...(filters.status
                ? { status: filters.status }
                : {}),

            ...(filters.search
                ? {
                    $or: [

                        {
                            name: {
                                $regex: this.escapeRegex(
                                    filters.search
                                ),
                                $options: "i"
                            }
                        },

                        {
                            email: {
                                $regex: this.escapeRegex(
                                    filters.search
                                ),
                                $options: "i"
                            }
                        }

                    ]
                }
                : {})

        };

        console.log("mongodb Query:", query);
        console.log("Filters:", filters);

console.log("Database:", AccountModel.db.name);

console.log("Collection:", AccountModel.collection.name);



        const skip =
            (filters.page - 1) * filters.limit;


        const [documents, total] = await Promise.all([

            AccountModel.find(query)

                .select(accountProjection)

                .sort({
                    createdAt: -1,
                    _id: -1
                })

                .skip(skip)

                .limit(filters.limit)

                .lean<AccountRecord[]>()

                .exec(),


            AccountModel.countDocuments(query).exec()

        ]);


        return {

            accounts: documents.map(
                document => this.toAccount(document)
            ),

            total

        };

    }


    // Find a vendor or delivery agent

    async findById(
        accountId: string
    ): Promise<ManagedAccount | null> {

        if (!Types.ObjectId.isValid(accountId)) {

            return null;

        }


        const document = await AccountModel.findOne({

            _id: accountId,

            role: {
                $in: manageableRoles
            },

            deletedAt: null

        })

            .select(accountProjection)

            .lean<AccountRecord>()

            .exec();


        return document
            ? this.toAccount(document)
            : null;

    }


    // Approve account

    async approve(

        accountId: string,

        adminId: string

    ): Promise<ManagedAccount | null> {

        if (!Types.ObjectId.isValid(accountId)) {

            return null;

        }


        const document =
            await AccountModel.findOneAndUpdate(

                {

                    _id: accountId,

                    role: {
                        $in: manageableRoles
                    },

                    status: AccountStatus.PENDING_APPROVAL,

                    isEmailVerified: true,

                    deletedAt: null

                },

                {

                    $set: {

                        status: AccountStatus.ACTIVE,

                        approvedBy: adminId,

                        approvedAt: new Date(),

                        rejectedBy: null,

                        rejectedAt: null,

                        rejectionReason: null

                    }

                },

                {

                    new: true,

                    runValidators: true

                }

            )

                .select(accountProjection)

                .lean<AccountRecord>()

                .exec();


        return document
            ? this.toAccount(document)
            : null;

    }


    // Reject account

    async reject(

        accountId: string,

        adminId: string,

        reason: string

    ): Promise<ManagedAccount | null> {

        if (!Types.ObjectId.isValid(accountId)) {

            return null;

        }


        const document =
            await AccountModel.findOneAndUpdate(

                {

                    _id: accountId,

                    role: {
                        $in: manageableRoles
                    },

                    status: AccountStatus.PENDING_APPROVAL,

                    deletedAt: null

                },

                {

                    $set: {

                        status: AccountStatus.REJECTED,

                        rejectedBy: adminId,

                        rejectedAt: new Date(),

                        rejectionReason: reason

                    }

                },

                {

                    new: true,

                    runValidators: true

                }

            )

                .select(accountProjection)

                .lean<AccountRecord>()

                .exec();


        return document
            ? this.toAccount(document)
            : null;

    }


    private escapeRegex(value: string): string {

        return value.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

    }

}
