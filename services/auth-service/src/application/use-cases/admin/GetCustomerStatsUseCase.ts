import { inject, injectable } from "tsyringe";

import type { IAdminCustomerRepository } from "../../../domain/repositories/IAdminCustomerRepository";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class GetCustomerStatsUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerRepository)
    private readonly repository: IAdminCustomerRepository,
  ) {}

  async execute() {
    return this.repository.getStatistics();
  }
}
