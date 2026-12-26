import { inject, injectable } from "tsyringe";

import type { IAdminCustomerClient } from "../../services/IAdminCustomerClient";

import type { BlockCustomerDTO } from "../../dto/adminCustomerDto";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class BlockCustomerUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerClient)
    private readonly client: IAdminCustomerClient,
  ) {}

  async execute(dto: BlockCustomerDTO) {
    return this.client.blockCustomer(dto);
  }
}
