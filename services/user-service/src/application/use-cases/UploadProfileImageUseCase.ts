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
export class UploadProfileImageUseCase {

    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository,

        @inject(TOKENS.ImageService)
        private readonly imageService: IImageService
    ) {}

    async execute(
        accountId: string,
        buffer: Buffer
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

        const oldPublicId =
            user.profileImage?.publicId ?? null;

        const newImage =
            await this.imageService.upload(buffer);

        let updatedUser;

        try {

            updatedUser =
                await this.userRepository.replaceProfileImage(
                    accountId,
                    oldPublicId,
                    newImage
                );

            if (!updatedUser) {

                throw new AppError(
                    "Profile image changed. Please try again.",
                    "PROFILE_IMAGE_CONFLICT",
                    409
                );
            }

        } catch (error) {

            // Check before cleanup in case a database write
            // succeeded but its response was interrupted.
            try {

                const current =
                    await this.userRepository.findByAccountId(
                        accountId
                    );

                if (
                    current?.profileImage?.publicId !==
                    newImage.publicId
                ) {

                    await this.imageService.delete(
                        newImage.publicId
                    );
                }

            } catch (cleanupError) {

                console.error(
                    "Image cleanup requires retry",
                    cleanupError
                );
            }

            throw error;
        }

        if (oldPublicId) {

            await this.imageService
                .delete(oldPublicId)
                .catch(console.error);
        }

        return toUserProfileDTO(updatedUser);
    }
}