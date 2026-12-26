import { container } from "tsyringe";

//repo

import type { IUserRepository } from "../domain/repositories/IUserRepository";

import { UserRepository } from "../infrastructure/repositories/UserRepository";

//services

import type { IImageService } from "../application/services/IImageService";

import { CloudinaryImageService } from "../infrastructure/services/CloudinaryImageService";
import {IAdminCustomerClient} from "../application/services/IAdminCustomerClient";
import {AdminCustomerHttpClient} from "../infrastructure/services/AdminCustomerHttpClient";

import { TOKENS } from "./tokens";




container.registerSingleton<IAdminCustomerClient>(
  TOKENS.AdminCustomerClient,
  AdminCustomerHttpClient,
);

container.registerSingleton<IUserRepository>(
  TOKENS.UserRepository,
  UserRepository,
);

container.registerSingleton<IImageService>(
  TOKENS.ImageService,
  CloudinaryImageService,
);

export { container };
