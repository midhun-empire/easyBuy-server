import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import { type UpdateStoreAddressDTO, toVendorProfileDTO} from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class UpdateStoreAddressUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(dto: UpdateStoreAddressDTO) {
    const vendor = await this.repository.updateAddress(
      dto.accountId,
      dto.address,
    );

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    return toVendorProfileDTO(vendor);
  }
}
