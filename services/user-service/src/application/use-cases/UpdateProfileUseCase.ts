import { injectable, inject } from "tsyringe";

import type {
    IUserRepository,
    UpdateUserData
} from "../../domain/repositories/IUserRepository";

import {
    toUserProfileDTO,
    type UpdateProfileDTO,
    type UserProfileDTO
} from "../dto/userDto";

import { AppError } from "../../domain/errors/AppError";
import { TOKENS } from "../../di/tokens";

@injectable()
export class UpdateProfileUseCase {

    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository
    ) {}

    async execute(
        accountId: string,
        data: UpdateProfileDTO
    ): Promise<UserProfileDTO> {

        const updateData: UpdateUserData = {};

        if (data.name !== undefined) {
            updateData.name = data.name;
        }

        if (data.gender !== undefined) {
            updateData.gender = data.gender;
        }

        if (data.dateOfBirth !== undefined) {

            updateData.dateOfBirth = data.dateOfBirth
                ? new Date(data.dateOfBirth)
                : null;
        }

        const user =
            await this.userRepository.updateProfile(
                accountId,
                updateData
            );

        if (!user) {

            throw new AppError(
                "User profile not found",
                "PROFILE_NOT_FOUND",
                404
            );
        }

        return toUserProfileDTO(user);
    }
}