import { injectable, inject } from "tsyringe";

import { IAdminCustomerClient } from "../../services/IAdminCustomerClient";

import { TOKENS } from "../../../di/tokens";

import type { UnblockCustomerDTO } from "../../dto/adminCustomerDto";

@injectable()
export class UnblockCustomerUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerClient)
    private readonly client: IAdminCustomerClient,
  ) {}

  async execute(dto: UnblockCustomerDTO) {
    return this.client.unblockCustomer(dto);
  }
}
