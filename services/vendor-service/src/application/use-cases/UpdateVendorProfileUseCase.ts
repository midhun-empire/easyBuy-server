import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import { type UpdateVendorProfileDTO,toVendorProfileDTO} from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()

export class UpdateVendorProfileUseCase {
    
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(accountId: string, dto: UpdateVendorProfileDTO) {
    const vendor = await this.repository.updateProfile(accountId, dto);

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    return toVendorProfileDTO(vendor);
  }
}
