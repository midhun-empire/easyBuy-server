export interface CustomerAccountDTO {
  accountId: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  isEmailVerified: boolean;
  blockedAt: string | null;
  blockReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerListFilterDTO {
  page: number;
  limit: number;
  search?: string;
  status?: string;
}

export interface CustomerListResponseDTO {
  customers: CustomerAccountDTO[];

  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CustomerStatisticsDTO {
  total: number;
  active: number;
  blocked: number;
}

export interface CustomerDetailsDTO extends CustomerAccountDTO {
  profile: {
    id: string;
    name: string;
    gender: string | null;
    dateOfBirth: string | null;
    profileImage: string | null;
    createdAt: string;
    updatedAt: string;
  } | null;
}

export interface BlockCustomerDTO {
  accountId: string;
  reason: string;
  accessToken: string;
}

export interface UnblockCustomerDTO {
  accountId: string;
  accessToken: string;
}
