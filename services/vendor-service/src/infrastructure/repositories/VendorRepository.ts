import { injectable } from "tsyringe";

import { Types } from "mongoose";

import type {
  IVendorRepository,
  CreateVendorData,
  UpdateVendorData,
} from "../../domain/repositories/IVendorRepository";

import type {
  Vendor,
  StoreAddress,
  StoreLogo,
  OperatingHour,
  DayOfWeek,
} from "../../domain/entities/vendor";

import { VendorModel } from "../database/models/VendorModel";

type VendorDocument = InstanceType<typeof VendorModel>;

@injectable()
export class VendorRepository implements IVendorRepository {
  private toDomain(document: VendorDocument): Vendor {
    return {
      id: document._id.toString(),

      accountId: document.accountId,

      ownerName: document.ownerName,

      storeName: document.storeName ?? "",

      description: document.description ?? "",

      businessEmail: document.businessEmail,

      businessPhone: document.businessPhone ?? null,

      logo: document.logo
        ? {
            url: document.logo.url,
            publicId: document.logo.publicId,
          }
        : null,

      address: document.address
        ? {
            addressLine: document.address.addressLine,
            city: document.address.city,
            district: document.address.district,
            state: document.address.state,
            postalCode: document.address.postalCode,
            country: document.address.country,
            latitude: document.address.latitude ?? null,
            longitude: document.address.longitude ?? null,
          }
        : null,

      operatingHours: document.operatingHours.map((hour) => ({
        day: hour.day as DayOfWeek,
        openTime: hour.openTime,
        closeTime: hour.closeTime,
        isClosed: hour.isClosed,
      })),

      isOpen: document.isOpen,

      createdAt: document.createdAt,

      updatedAt: document.updatedAt,
    };
  }

  async createIfNotExists(data: CreateVendorData): Promise<Vendor> {
    const now = new Date();

    try {
      const document = await VendorModel.findOneAndUpdate(
        {
          accountId: data.accountId,
        },

        {
          $setOnInsert: {
            ...data,
            createdAt: now,
            updatedAt: now,
          },
        },

        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
          timestamps: false,
        },
      );

      if (!document) {
        throw new Error("Unable to create vendor profile");
      }

      return this.toDomain(document);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        const existing = await this.findByAccountId(data.accountId);

        if (existing) return existing;
      }

      throw error;
    }
  }

  async findByAccountId(accountId: string): Promise<Vendor | null> {
    const document = await VendorModel.findOne({
      accountId,
    });

    return document ? this.toDomain(document) : null;
  }

  async findById(vendorId: string): Promise<Vendor | null> {
    if (!Types.ObjectId.isValid(vendorId)) {
      return null;
    }

    const document = await VendorModel.findById(vendorId);

    return document ? this.toDomain(document) : null;
  }

  async updateProfile(
    accountId: string,
    data: UpdateVendorData,
  ): Promise<Vendor | null> {
    const document = await VendorModel.findOneAndUpdate(
      { accountId },

      { $set: data },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return document ? this.toDomain(document) : null;
  }

  async updateAddress(
    accountId: string,
    address: StoreAddress,
  ): Promise<Vendor | null> {
    const document = await VendorModel.findOneAndUpdate(
      { accountId },

      { $set: { address } },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return document ? this.toDomain(document) : null;
  }

  async updateOperatingHours(
    accountId: string,
    operatingHours: OperatingHour[],
  ): Promise<Vendor | null> {
    const document = await VendorModel.findOneAndUpdate(
      { accountId },

      {
        $set: {
          operatingHours,

          ...(operatingHours.every((hour) => hour.isClosed)
            ? { isOpen: false }
            : {}),
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return document ? this.toDomain(document) : null;
  }

  async updateStoreStatus(
    accountId: string,
    isOpen: boolean,
  ): Promise<Vendor | null> {
    const filter = isOpen
      ? {
          accountId,
          storeName: { $ne: "" },
          address: { $ne: null },
          operatingHours: {
            $elemMatch: { isClosed: false },
          },
        }
      : { accountId };

    const document = await VendorModel.findOneAndUpdate(
      filter,

      { $set: { isOpen } },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return document ? this.toDomain(document) : null;
  }

  async replaceLogo(
    accountId: string,
    expectedPublicId: string | null,
    logo: StoreLogo | null,
  ): Promise<Vendor | null> {
    const document = await VendorModel.findOneAndUpdate(
      {
        accountId,

        "logo.publicId": expectedPublicId,
      },

      {
        $set: { logo },
      },

      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return document ? this.toDomain(document) : null;
  }
}
