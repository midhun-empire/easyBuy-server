import { injectable, inject } from "tsyringe";

import type {
    IUserRepository
} from "../../domain/repositories/IUserRepository";

import type {
    IImageService
} from "../services/IImageService";

import {
    toUserProfileDTO,
    type UserProfileDTO
} from "../dto/userDto";

import { AppError } from "../../domain/errors/AppError";
import { TOKENS } from "../../di/tokens";

@injectable()
export class DeleteProfileImageUseCase {

    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository,

        @inject(TOKENS.ImageService)
        private readonly imageService: IImageService
    ) {}

    async execute(
        accountId: string
    ): Promise<UserProfileDTO> {

        const user =
            await this.userRepository.findByAccountId(accountId);

        if (!user) {

            throw new AppError(
                "User profile not found",
                "PROFILE_NOT_FOUND",
                404
            );
        }

        if (!user.profileImage) {
            return toUserProfileDTO(user);
        }

        const updatedUser =
            await this.userRepository.replaceProfileImage(
                accountId,
                user.profileImage.publicId,
                null
            );

        if (!updatedUser) {

            throw new AppError(
                "Profile image changed. Please try again.",
                "PROFILE_IMAGE_CONFLICT",
                409
            );
        }

        await this.imageService
            .delete(user.profileImage.publicId)
            .catch(console.error);

        return toUserProfileDTO(updatedUser);
    }
}