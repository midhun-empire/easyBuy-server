import { inject, injectable } from "tsyringe";

import type { IAdminCustomerRepository } from "../../../domain/repositories/IAdminCustomerRepository";

import { toCustomerResponseDTO } from "../../dto/adminCustomerDto";

import { AppError } from "../../../domain/errors/AppError";
import { TOKENS } from "../../../di/tokens";

@injectable()
export class GetCustomerUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerRepository)
    private readonly repository: IAdminCustomerRepository,
  ) {}

  async execute(accountId: string) {
    const customer = await this.repository.findById(accountId);

    if (!customer) {
      throw new AppError("Customer not found", "CUSTOMER_NOT_FOUND");
    }

    return toCustomerResponseDTO(customer);
  }
}
