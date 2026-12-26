import type { Request, Response } from "express";

import { injectable } from "tsyringe";

import { ListCustomersUseCase } from "../../application/use-cases/admin/ListCustomersUseCase";

import { GetCustomerUseCase } from "../../application/use-cases/admin/GetCustomerUseCase";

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

    private readonly getCustomerUseCase: GetCustomerUseCase,

    private readonly getCustomerStatsUseCase: GetCustomerStatsUseCase,

    private readonly blockCustomerUseCase: BlockCustomerUseCase,

    private readonly unblockCustomerUseCase: UnblockCustomerUseCase,
  ) {}

  listCustomers = async (req: Request, res: Response): Promise<void> => {
    const filter = listCustomersSchema.parse(req.query);

    const result = await this.listCustomersUseCase.execute(filter);

    res.status(200).json({
      success: true,
      message: "Customers retrieved successfully",
      data: result,
    });
  };

  getCustomer = async (req: Request, res: Response): Promise<void> => {
    const { accountId } = customerIdSchema.parse(req.params);

    const result = await this.getCustomerUseCase.execute(accountId);

    res.status(200).json({
      success: true,
      message: "Customer retrieved successfully",
      data: result,
    });
  };

  getStatistics = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.getCustomerStatsUseCase.execute();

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
      adminId: req.user!.sub,
      reason,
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
    });

    res.status(200).json({
      success: true,
      message: "Customer unblocked successfully",
      data: result,
    });
  };
}
