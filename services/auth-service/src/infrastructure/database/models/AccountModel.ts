import { Schema, model } from "mongoose";

import { Role } from "@easybuy/common";

import { AccountStatus } from "../../../domain/enums/AccountStatus";

interface AccountDocument {
  name: string;

  email: string;

  phone?: string;

  passwordHash: string;

  role: Role;

  status: AccountStatus;

  isEmailVerified: boolean;

  lastLoginAt?: Date;

  approvedBy?: string | null;

  approvedAt?: Date | null;

  rejectedBy?: string | null;

  rejectedAt?: Date | null;

  rejectionReason?: string | null;

  passwordChangedAt?: Date;

  createdAt: Date;

  updatedAt: Date;

  deletedAt?: Date;

  blockedAt?: Date;

  blockedBy?: string | null;

  blockReason?: string | null;

  unblockedAt?: Date;

  accessValidAfter?: Date;
}

const accountSchema = new Schema<AccountDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(Role),
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(AccountStatus),
      default: AccountStatus.PENDING_VERIFICATION,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    approvedBy: {
      type: String,

      default: null,
    },
    approvedAt: {
      type: Date,

      default: null,
    },

    rejectedBy: {
      type: String,

      default: null,
    },

    rejectedAt: {
      type: Date,

      default: null,
    },

    rejectionReason: {
      type: String,

      default: null,

      maxlength: 500,
    },

    lastLoginAt: {
      type: Date,
    },

    passwordChangedAt: {
      type: Date,
    },

    deletedAt: {
      type: Date,
    },
    blockedAt: {
      type: Date,
      default: null,
    },

    blockedBy: {
      type: String,
      default: null,
    },

    blockReason: {
      type: String,
      default: null,
      maxlength: 500,
    },

    unblockedAt: {
      type: Date,
      default: null,
    },

    accessValidAfter: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
    versionKey: false,
    collection: "accounts",
  },
);

accountSchema.index({
  role: 1,
  status: 1,
  createdAt: -1,
});

export const AccountModel = model<AccountDocument>("Account", accountSchema);
