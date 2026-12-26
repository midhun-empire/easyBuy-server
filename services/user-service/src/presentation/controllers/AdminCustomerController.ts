import type { Request, Response } from "express";

import { injectable } from "tsyringe";

import { AppError } from "../../domain/errors/AppError";

import { ListCustomersUseCase } from "../../application/use-cases/admin/ListCustomersUseCase";

import { GetCustomerDetailsUseCase } from "../../application/use-cases/admin/GetCustomerDetailsUseCase";

import { GetCustomerStatsUseCase } from "../../application/use-cases/admin/GetCustomerStatsUseCase";

import { BlockCustomerUseCase } from "../../application/use-cases/admin/BlockCustomerUseCase";

import { UnblockCustomerUseCase } from "../../application/use-cases/admin/UnblockCustomerUseCase";

import {
  customerIdSchema,
  listCustomersSchema,
  blockCustomerSchema,
} from "../validators/adminCustomerValidator";

@injectable()
export class AdminCustomerController {
  constructor(
    private readonly listCustomersUseCase: ListCustomersUseCase,

    private readonly getCustomerDetailsUseCase: GetCustomerDetailsUseCase,

    private readonly getCustomerStatsUseCase: GetCustomerStatsUseCase,

    private readonly blockCustomerUseCase: BlockCustomerUseCase,

    private readonly unblockCustomerUseCase: UnblockCustomerUseCase,
  ) {}

  private getAccessToken(req: Request): string {
    const authorization = req.headers.authorization;

    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      throw new AppError("Access token required", "ACCESS_TOKEN_REQUIRED", 401);
    }

    return match[1];
  }

  listCustomers = async (req: Request, res: Response): Promise<void> => {
    const filter = listCustomersSchema.parse(req.query);

    const result = await this.listCustomersUseCase.execute(
      filter,
      this.getAccessToken(req),
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getCustomerDetails = async (req: Request, res: Response): Promise<void> => {
    const { accountId } = customerIdSchema.parse(req.params);

    const result = await this.getCustomerDetailsUseCase.execute(
      accountId,
      this.getAccessToken(req),
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  getStatistics = async (req: Request, res: Response): Promise<void> => {
    const result = await this.getCustomerStatsUseCase.execute(
      this.getAccessToken(req),
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  };

  blockCustomer = async (req: Request, res: Response): Promise<void> => {
    const { accountId } = customerIdSchema.parse(req.params);

    const { reason } = blockCustomerSchema.parse(req.body);

    const result = await this.blockCustomerUseCase.execute({
      accountId,
      reason,
      accessToken: this.getAccessToken(req),
    });

    res.status(200).json({
      success: true,
      message: "Customer blocked successfully",
      data: result,
    });
  };

  unblockCustomer = async (req: Request, res: Response): Promise<void> => {
    const { accountId } = customerIdSchema.parse(req.params);

    const result = await this.unblockCustomerUseCase.execute({
      accountId,
      accessToken: this.getAccessToken(req),
    });

    res.status(200).json({
      success: true,
      message: "Customer unblocked successfully",
      data: result,
    });
  };
}
