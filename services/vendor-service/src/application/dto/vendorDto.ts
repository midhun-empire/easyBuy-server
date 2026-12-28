import type {
  Vendor,
  StoreAddress,
  OperatingHour,
} from "../../domain/entities/vendor";


export interface CreateVendorProfileDTO {
  accountId: string;
  name: string;
  email: string;
  phone?: string | null;
}

export interface UpdateVendorProfileDTO {
  ownerName?: string;
  storeName?: string;
  description?: string;
  businessEmail?: string;
  businessPhone?: string | null;
}

export interface UpdateStoreAddressDTO {
  accountId: string;
  address: StoreAddress;
}

export interface UpdateOperatingHoursDTO {
  accountId: string;
  operatingHours: OperatingHour[];
}

export interface UpdateStoreStatusDTO {
  accountId: string;
  isOpen: boolean;
}

export interface VendorProfileDTO {
  id: string;
  accountId: string;
  ownerName: string;
  storeName: string;
  description: string;
  businessEmail: string;
  businessPhone: string | null;
  logo: string | null;
  address: StoreAddress | null;
  operatingHours: OperatingHour[];
  isOpen: boolean;
  createdAt: string;
  updatedAt: string;
}

export function toVendorProfileDTO(vendor: Vendor): VendorProfileDTO {
  return {
    id: vendor.id,
    accountId: vendor.accountId,
    ownerName: vendor.ownerName,
    storeName: vendor.storeName,
    description: vendor.description,
    businessEmail: vendor.businessEmail,
    businessPhone: vendor.businessPhone,
    logo: vendor.logo?.url ?? null,
    address: vendor.address,
    operatingHours: vendor.operatingHours,
    isOpen: vendor.isOpen,
    createdAt: vendor.createdAt.toISOString(),
    updatedAt: vendor.updatedAt.toISOString(),
  };
}
