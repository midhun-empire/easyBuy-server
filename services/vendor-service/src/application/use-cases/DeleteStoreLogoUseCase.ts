import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import type { IImageService } from "../services/IImageService";

import { toVendorProfileDTO } from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class DeleteStoreLogoUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,

    @inject(TOKENS.ImageService)
    private readonly imageService: IImageService,
  ) {}

  async execute(accountId: string) {
    const vendor = await this.repository.findByAccountId(accountId);

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    if (!vendor.logo) {
      return toVendorProfileDTO(vendor);
    }

    const publicId = vendor.logo.publicId;

    const updatedVendor = await this.repository.replaceLogo(
      accountId,
      publicId,
      null,
    );

    if (!updatedVendor) {
      throw new AppError(
        "Store logo was modified. Please retry.",
        "LOGO_UPDATE_CONFLICT",
        409,
      );
    }

    await this.imageService.delete(publicId).catch(console.error);

    return toVendorProfileDTO(updatedVendor);
  }
}
