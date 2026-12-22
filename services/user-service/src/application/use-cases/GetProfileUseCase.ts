import { injectable, inject } from "tsyringe";

import type {
    IUserRepository
} from "../../domain/repositories/IUserRepository";

import {
    toUserProfileDTO,
    type UserProfileDTO
} from "../dto/userDto";

import { AppError } from "../../domain/errors/AppError";
import { TOKENS } from "../../di/tokens";

@injectable()
export class GetProfileUseCase {

    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository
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

        return toUserProfileDTO(user);
    }
}