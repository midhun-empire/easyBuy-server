import { container } from "tsyringe";

import { TOKENS } from "./tokens";

import type { IVendorRepository } from "../domain/repositories/IVendorRepository";

import type { IImageService } from "../application/services/IImageService";

import { VendorRepository } from "../infrastructure/repositories/VendorRepository";

import { CloudinaryImageService } from "../infrastructure/services/CloudinaryImageService";

container.registerSingleton<IVendorRepository>(
  TOKENS.VendorRepository,

  VendorRepository,
);

container.registerSingleton<IImageService>(
  TOKENS.ImageService,

  CloudinaryImageService,
);

export { container };
