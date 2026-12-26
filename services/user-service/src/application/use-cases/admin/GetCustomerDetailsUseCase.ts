import { inject, injectable } from "tsyringe";

import type { IAdminCustomerClient } from "../../services/IAdminCustomerClient";

import type { IUserRepository } from "../../../domain/repositories/IUserRepository";

import type { CustomerDetailsDTO } from "../../dto/adminCustomerDto";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class GetCustomerDetailsUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerClient)
    private readonly client: IAdminCustomerClient,

    @inject(TOKENS.UserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(
    accountId: string,
    accessToken: string,
  ): Promise<CustomerDetailsDTO> {
    const account = await this.client.getCustomer(accountId, accessToken);

    const user = await this.userRepository.findByAccountId(accountId);

    return {
      ...account,

      profile: user
        ? {
            id: user.id,
            name: user.name,
            gender: user.gender,
            dateOfBirth: user.dateOfBirth?.toISOString() ?? null,
            profileImage: user.profileImage?.url ?? null,
            createdAt: user.createdAt.toISOString(),
            updatedAt: user.updatedAt.toISOString(),
          }
        : null,
    };
  }
}
