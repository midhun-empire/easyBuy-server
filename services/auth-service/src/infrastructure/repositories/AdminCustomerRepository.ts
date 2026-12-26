import { injectable } from "tsyringe";

import { Types, type QueryFilter } from "mongoose";

import { Role } from "@easybuy/common";

import { AccountModel } from "../database/models/AccountModel";

import { AccountStatus } from "../../domain/enums/AccountStatus";

import type {
  IAdminCustomerRepository,
  CustomerAccount,
  ListCustomersFilter,
  CustomerListResult,
  CustomerStatistics,
} from "../../domain/repositories/IAdminCustomerRepository";

type AccountDocument = InstanceType<typeof AccountModel>;

const CUSTOMER_FIELDS =
  "_id name email phone status isEmailVerified " +
  "blockedAt blockReason createdAt updatedAt";

@injectable()
export class AdminCustomerRepository implements IAdminCustomerRepository {
  private toDomain(account: AccountDocument): CustomerAccount {
    return {
      accountId: account._id.toString(),
      name: account.name,
      email: account.email,
      phone: account.phone ?? null,
      status: account.status as AccountStatus,
      isEmailVerified: account.isEmailVerified,
      blockedAt: account.blockedAt ?? null,
      blockReason: account.blockReason ?? null,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    };
  }

  async findAll(filter: ListCustomersFilter): Promise<CustomerListResult> {
    const query: QueryFilter<AccountDocument> = {
      role: Role.USER,
      deletedAt: null,
    };

    if (filter.status) {
      query.status = filter.status;
    }

    if (filter.search) {
      const escapedSearch = filter.search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );

      const regex = new RegExp(escapedSearch, "i");

      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const skip = (filter.page - 1) * filter.limit;

    const [accounts, total] = await Promise.all([
      AccountModel.find(query)
        .select(CUSTOMER_FIELDS)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(filter.limit)
        .exec(),

      AccountModel.countDocuments(query),
    ]);

    return {
      customers: accounts.map((account) => this.toDomain(account)),
      total,
    };
  }

  async findById(accountId: string): Promise<CustomerAccount | null> {
    if (!Types.ObjectId.isValid(accountId)) {
      return null;
    }

    const account = await AccountModel.findOne({
      _id: accountId,
      role: Role.USER,
      deletedAt: null,
    }).select(CUSTOMER_FIELDS);

    return account ? this.toDomain(account) : null;
  }

  async getStatistics(): Promise<CustomerStatistics> {
    const baseFilter = {
      role: Role.USER,
      deletedAt: null,
    };

    const [total, active, blocked] = await Promise.all([
      AccountModel.countDocuments(baseFilter),

      AccountModel.countDocuments({
        ...baseFilter,
        status: AccountStatus.ACTIVE,
      }),

      AccountModel.countDocuments({
        ...baseFilter,
        status: AccountStatus.BLOCKED,
      }),
    ]);

    return {
      total,
      active,
      blocked,
    };
  }

  async block(
    accountId: string,
    adminId: string,
    reason: string,
  ): Promise<CustomerAccount | null> {
    const now = new Date();

    const account = await AccountModel.findOneAndUpdate(
      {
        _id: accountId,
        role: Role.USER,
        status: AccountStatus.ACTIVE,
        deletedAt: null,
      },
      {
        $set: {
          status: AccountStatus.BLOCKED,
          blockedAt: now,
          blockedBy: adminId,
          blockReason: reason,
          accessValidAfter: now,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select(CUSTOMER_FIELDS);

    return account ? this.toDomain(account) : null;
  }

  async unblock(accountId: string): Promise<CustomerAccount | null> {
    const now = new Date();

    const account = await AccountModel.findOneAndUpdate(
      {
        _id: accountId,
        role: Role.USER,
        status: AccountStatus.BLOCKED,
        deletedAt: null,
      },
      {
        $set: {
          status: AccountStatus.ACTIVE,
          blockedAt: null,
          blockedBy: null,
          blockReason: null,
          unblockedAt: now,
          accessValidAfter: now,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select(CUSTOMER_FIELDS);

    return account ? this.toDomain(account) : null;
  }
}
