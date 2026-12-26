import { inject, injectable } from "tsyringe";

import type {IAdminCustomerRepository,ListCustomersFilter,} from "../../../domain/repositories/IAdminCustomerRepository";

import { toCustomerResponseDTO } from "../../dto/adminCustomerDto";

import { TOKENS } from "../../../di/tokens";

@injectable()
export class ListCustomersUseCase {
  constructor(
    @inject(TOKENS.AdminCustomerRepository)
    private readonly repository: IAdminCustomerRepository,
  ) {}

  async execute(filter: ListCustomersFilter) {
    const result = await this.repository.findAll(filter);

    return {
      customers: result.customers.map(toCustomerResponseDTO),

      pagination: {
        page: filter.page,
        limit: filter.limit,
        total: result.total,
        totalPages: Math.ceil(result.total / filter.limit),
      },
    };
  }
}
