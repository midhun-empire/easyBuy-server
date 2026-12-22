import { injectable, inject } from "tsyringe";

import type {
    IUserRepository
} from "../../domain/repositories/IUserRepository";

import { TOKENS } from "../../di/tokens";

@injectable()
export class SyncContactUseCase {

    constructor(

        @inject(TOKENS.UserRepository)
        private readonly userRepository: IUserRepository

    ) {}

    async execute(data: {
        accountId: string;
        type: "email" | "phone";
        value: string;
        updatedAt: string;
    }): Promise<void> {

        await this.userRepository.syncContact({
            accountId: data.accountId,
            type: data.type,
            value: data.value,
            updatedAt: new Date(data.updatedAt)
        });
    }
}