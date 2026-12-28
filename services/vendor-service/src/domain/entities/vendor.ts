export interface StoreLogo {
  url: string;
  publicId: string;
}

export interface StoreAddress {
  addressLine: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  country: string;
  latitude: number | null;
  longitude: number | null;
}

export type DayOfWeek =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export interface OperatingHour {
  day: DayOfWeek;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface Vendor {
  id: string;
  accountId: string;
  ownerName: string;
  storeName: string;
  description: string;
  businessEmail: string;
  businessPhone: string | null;
  logo: StoreLogo | null;
  address: StoreAddress | null;
  operatingHours: OperatingHour[];
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}
