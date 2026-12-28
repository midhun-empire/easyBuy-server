import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import { type UpdateOperatingHoursDTO, toVendorProfileDTO} from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class UpdateOperatingHoursUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(dto: UpdateOperatingHoursDTO) {
    const vendor = await this.repository.updateOperatingHours(
      dto.accountId,
      dto.operatingHours,
    );

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    return toVendorProfileDTO(vendor);
  }
}
