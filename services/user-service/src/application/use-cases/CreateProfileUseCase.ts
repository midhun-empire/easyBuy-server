import { injectable, inject } from "tsyringe";

import type {
    IUserRepository
} from "../../domain/repositories/IUserRepository";

import type {
    CreateProfileDTO
} from "../dto/userDto";

import { TOKENS } from "../../di/tokens";

@injectable()
export class CreateProfileUseCase {

    constructor(
        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository
    ) {}

    async execute(
        data: CreateProfileDTO
    ): Promise<void> {

        await this.userRepository.createIfNotExists({
            accountId: data.accountId,
            name: data.name,
            email: data.email,
            phone: data.phone ?? null
        });
    }
}