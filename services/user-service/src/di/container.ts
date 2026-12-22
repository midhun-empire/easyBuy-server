import { container } from "tsyringe";

import type {
    IUserRepository
} from "../domain/repositories/IUserRepository";

import type {
    IImageService
} from "../application/services/IImageService";

import {
    UserRepository
} from "../infrastructure/repositories/UserRepository";

import {
    CloudinaryImageService
} from "../infrastructure/services/CloudinaryImageService";

import { TOKENS } from "./tokens";

container.registerSingleton<IUserRepository>(
    TOKENS.UserRepository,
    UserRepository
);

container.registerSingleton<IImageService>(
    TOKENS.ImageService,
    CloudinaryImageService
);

export { container };