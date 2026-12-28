import { inject, injectable } from "tsyringe";

import type { IVendorRepository } from "../../domain/repositories/IVendorRepository";

import type { CreateVendorProfileDTO } from "../dto/vendorDto";

import { TOKENS } from "../../di/tokens";

@injectable()
export class CreateVendorProfileUseCase {
  constructor(
    @inject(TOKENS.VendorRepository)
    private readonly repository: IVendorRepository,
  ) {}

  async execute(dto: CreateVendorProfileDTO) {
    return this.repository.createIfNotExists({
      accountId: dto.accountId,

      ownerName: dto.name,

      businessEmail: dto.email,

      businessPhone: dto.phone ?? null,
    });
  }
}
