import { inject, injectable } from "tsyringe";

import type { IAdminCustomerClient } from "../../services/IAdminCustomerClient";

import type { CustomerListFilterDTO } from "../../dto/adminCustomerDto";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class ListCustomersUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerClient)
    private readonly client: IAdminCustomerClient,
  ) {}

  async execute(filter: CustomerListFilterDTO, accessToken: string) {
    return this.client.listCustomers(filter, accessToken);
  }
}
