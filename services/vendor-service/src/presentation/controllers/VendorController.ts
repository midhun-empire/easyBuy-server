import type { Request, Response } from "express";

import { injectable } from "tsyringe";

import { GetVendorProfileUseCase } from "../../application/use-cases/GetVendorProfileUseCase";

import { UpdateVendorProfileUseCase } from "../../application/use-cases/UpdateVendorProfileUseCase";

import { UpdateStoreAddressUseCase } from "../../application/use-cases/UpdateStoreAddressUseCase";

import { UpdateOperatingHoursUseCase } from "../../application/use-cases/UpdateOperatingHoursUseCase";

import { UpdateStoreStatusUseCase } from "../../application/use-cases/UpdateStoreStatusUseCase";

import { UploadStoreLogoUseCase } from "../../application/use-cases/UploadStoreLogoUseCase";

import { DeleteStoreLogoUseCase } from "../../application/use-cases/DeleteStoreLogoUseCase";

import {
  updateVendorProfileSchema,
  storeAddressSchema,
  updateOperatingHoursSchema,
  updateStoreStatusSchema,
} from "../validators/vendorValidator";

import { AppError } from "../../domain/errors/AppError";

@injectable()
export class VendorController {
  constructor(
    private readonly getProfileUseCase: GetVendorProfileUseCase,

    private readonly updateProfileUseCase: UpdateVendorProfileUseCase,

    private readonly updateAddressUseCase: UpdateStoreAddressUseCase,

    private readonly updateHoursUseCase: UpdateOperatingHoursUseCase,

    private readonly updateStatusUseCase: UpdateStoreStatusUseCase,

    private readonly uploadLogoUseCase: UploadStoreLogoUseCase,

    private readonly deleteLogoUseCase: DeleteStoreLogoUseCase,
  ) {}

  getProfile = async (req: Request, res: Response): Promise<void> => {
    const data = await this.getProfileUseCase.execute(req.user!.sub);

    res.status(200).json({
      success: true,

      message: "Vendor profile retrieved",

      data,
    });
  };

  updateProfile = async (req: Request, res: Response): Promise<void> => {
    const dto = updateVendorProfileSchema.parse(req.body);

    const data = await this.updateProfileUseCase.execute(
      req.user!.sub,

      dto,
    );

    res.status(200).json({
      success: true,

      message: "Vendor profile updated",

      data,
    });
  };

  updateAddress = async (req: Request, res: Response): Promise<void> => {
    const address = storeAddressSchema.parse(req.body);

    const data = await this.updateAddressUseCase.execute({
      accountId: req.user!.sub,

      address,
    });

    res.status(200).json({
      success: true,

      message: "Store address updated",

      data,
    });
  };

  updateOperatingHours = async (req: Request, res: Response): Promise<void> => {
    const dto = updateOperatingHoursSchema.parse(req.body);

    const data = await this.updateHoursUseCase.execute({
      accountId: req.user!.sub,

      operatingHours: dto.operatingHours,
    });

    res.status(200).json({
      success: true,

      message: "Operating hours updated",

      data,
    });
  };

  updateStoreStatus = async (req: Request, res: Response): Promise<void> => {
    const dto = updateStoreStatusSchema.parse(req.body);

    const data = await this.updateStatusUseCase.execute({
      accountId: req.user!.sub,

      isOpen: dto.isOpen,
    });

    res.status(200).json({
      success: true,

      message: dto.isOpen
        ? "Store opened successfully"
        : "Store closed successfully",

      data,
    });
  };

  uploadLogo = async (req: Request, res: Response): Promise<void> => {
    if (!req.file || !req.file.buffer.length) {
      throw new AppError("Store logo is required", "LOGO_REQUIRED", 400);
    }

    const data = await this.uploadLogoUseCase.execute(
      req.user!.sub,

      req.file.buffer,
    );

    res.status(200).json({
      success: true,

      message: "Store logo uploaded",

      data,
    });
  };

  deleteLogo = async (req: Request, res: Response): Promise<void> => {
    const data = await this.deleteLogoUseCase.execute(req.user!.sub);

    res.status(200).json({
      success: true,

      message: "Store logo deleted",

      data,
    });
  };
}
