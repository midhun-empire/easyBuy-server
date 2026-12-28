import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import type { IImageService } from "../services/IImageService";

import { toVendorProfileDTO } from "../dto/vendorDto";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

@injectable()
export class UploadStoreLogoUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,

    @inject(TOKENS.ImageService)
    private readonly imageService: IImageService,
  ) {}

  async execute(accountId: string, buffer: Buffer) {
    const vendor = await this.repository.findByAccountId(accountId);

    if (!vendor) {
      throw new AppError("Vendor profile not found", "VENDOR_NOT_FOUND", 404);
    }

    const oldPublicId = vendor.logo?.publicId ?? null;

    const newLogo = await this.imageService.upload(buffer);

    const updatedVendor = await this.repository.replaceLogo(
      accountId,
      oldPublicId,
      newLogo,
    );

    if (!updatedVendor) {
      await this.imageService.delete(newLogo.publicId).catch(console.error);

      throw new AppError(
        "Store logo was modified. Please retry.",
        "LOGO_UPDATE_CONFLICT",
        409,
      );
    }

    if (oldPublicId) {
      await this.imageService.delete(oldPublicId).catch(console.error);
    }

    return toVendorProfileDTO(updatedVendor);
  }
}
