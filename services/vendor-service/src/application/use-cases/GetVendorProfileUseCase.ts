import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import { toVendorProfileDTO } from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class GetVendorProfileUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(accountId: string) {
    const vendor = await this.repository.findByAccountId(accountId);

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    return toVendorProfileDTO(vendor);
  }
}
