import { inject, injectable } from "tsyringe";

import type { IAdminCustomerRepository } from "../../../domain/repositories/IAdminCustomerRepository";

import { AccountStatus } from "../../../domain/enums/AccountStatus";

import { UnblockCustomerDTO, toCustomerResponseDTO,} from "../../dto/adminCustomerDto";

import { AppError } from "../../../domain/errors/AppError";
import { TOKENS } from "../../../di/tokens";

@injectable()
export class UnblockCustomerUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerRepository)
    private readonly repository: IAdminCustomerRepository,
  ) {}

  async execute(dto: UnblockCustomerDTO) {
    const customer = await this.repository.findById(dto.accountId);

    if (!customer) {
      throw new AppError("Customer not found", "CUSTOMER_NOT_FOUND");
    }

    if (customer.status !== AccountStatus.BLOCKED) {
      throw new AppError("Customer is not blocked", "CUSTOMER_NOT_BLOCKED");
    }

    const updatedCustomer = await this.repository.unblock(dto.accountId);

    if (!updatedCustomer) {
      throw new AppError(
        "Account status changed. Please try again.",
        "ACCOUNT_STATUS_CONFLICT",
      );
    }

    return toCustomerResponseDTO(updatedCustomer);
  }
}
