import { inject, injectable } from "tsyringe";

import type { IAdminCustomerClient } from "../../services/IAdminCustomerClient";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class GetCustomerStatsUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerClient)
    private readonly client: IAdminCustomerClient,
  ) {}

  async execute(accessToken: string) {
    return this.client.getStatistics(accessToken);
  }
}
