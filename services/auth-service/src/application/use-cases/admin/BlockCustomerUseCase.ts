import { inject, injectable } from "tsyringe";

import type { IAdminCustomerRepository } from "../../../domain/repositories/IAdminCustomerRepository";

import { AccountStatus } from "../../../domain/enums/AccountStatus";

import {BlockCustomerDTO, toCustomerResponseDTO,} from "../../dto/adminCustomerDto";

import { AppError } from "../../../domain/errors/AppError";
import { TOKENS } from "../../../di/tokens";

@injectable()
export class BlockCustomerUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerRepository)
    private readonly repository: IAdminCustomerRepository,
  ) {}

  async execute(dto: BlockCustomerDTO) {
    const customer = await this.repository.findById(dto.accountId);

    if (!customer) {
      throw new AppError("Customer not found", "CUSTOMER_NOT_FOUND");
    }

    if (customer.status === AccountStatus.BLOCKED) {
      throw new AppError(
        "Customer is already blocked",
        "CUSTOMER_ALREADY_BLOCKED",
      );
    }

    if (customer.status !== AccountStatus.ACTIVE) {
      throw new AppError(
        "Only active customers can be blocked",
        "INVALID_ACCOUNT_STATUS",
      );
    }

    const updatedCustomer = await this.repository.block(
      dto.accountId,
      dto.adminId,
      dto.reason,
    );

    if (!updatedCustomer) {
      throw new AppError(
        "Account status changed. Please try again.",
        "ACCOUNT_STATUS_CONFLICT",
      );
    }

    return toCustomerResponseDTO(updatedCustomer);
  }
}
