import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import {type UpdateStoreStatusDTO, toVendorProfileDTO} from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class UpdateStoreStatusUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(dto: UpdateStoreStatusDTO) {
    const vendor = await this.repository.findByAccountId(dto.accountId);

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    if (
      dto.isOpen &&
      (!vendor.storeName.trim() ||
        !vendor.address ||
        !vendor.operatingHours.some((hour) => !hour.isClosed))
    ) {
      throw new AppError(
        "Complete your store profile, address and operating hours first",
        "STORE_PROFILE_INCOMPLETE",
        400,
      );
    }

    const updatedVendor = await this.repository.updateStoreStatus(
      dto.accountId,
      dto.isOpen,
    );

    if (!updatedVendor) {
      throw new AppError(
        "Unable to update store status",
        "STORE_STATUS_CONFLICT",
        409,
      );
    }

    return toVendorProfileDTO(updatedVendor);
  }
}
