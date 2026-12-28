import type {
  Vendor,
  StoreLogo,
  StoreAddress,
  OperatingHour,
} from "../entities/vendor";

export interface CreateVendorData {
  accountId: string;
  ownerName: string;
  businessEmail: string;
  businessPhone: string | null;
}

export interface UpdateVendorData {
  ownerName?: string;
  storeName?: string;
  description?: string;
  businessEmail?: string;
  businessPhone?: string | null;
}

export interface IVendorRepository {
  createIfNotExists(data: CreateVendorData): Promise<Vendor>;

  findByAccountId(accountId: string): Promise<Vendor | null>;

  findById(vendorId: string): Promise<Vendor | null>;

  updateProfile(
    accountId: string,
    data: UpdateVendorData,
  ): Promise<Vendor | null>;

  updateAddress(
    accountId: string,
    address: StoreAddress,
  ): Promise<Vendor | null>;

  updateOperatingHours(
    accountId: string,
    hours: OperatingHour[],
  ): Promise<Vendor | null>;

  updateStoreStatus(accountId: string, isOpen: boolean): Promise<Vendor | null>;

  replaceLogo(
    accountId: string,
    expectedPublicId: string | null,
    logo: StoreLogo | null,
  ): Promise<Vendor | null>;
}
