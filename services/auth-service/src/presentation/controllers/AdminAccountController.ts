
import { injectable, inject } from "tsyringe";

import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    ListAccountsUseCase
} from "../../application/use-cases/admin/ListAccountsUseCase";

import {
    GetAccountUseCase
} from "../../application/use-cases/admin/GetAccountUseCase";

import {
    ApproveAccountUseCase
} from "../../application/use-cases/admin/ApproveAccountUseCase";

import {
    RejectAccountUseCase
} from "../../application/use-cases/admin/RejectAccountUseCase";

import {
    accountIdSchema,
    listAccountsSchema,
    rejectAccountSchema
} from "../validators/adminAccountValidator";

import { AppError } from "../../domain/errors/AppError";


@injectable()
export class AdminAccountController {

    constructor(

        @inject(ListAccountsUseCase)
        private readonly listAccountsUseCase:
            ListAccountsUseCase,

        @inject(GetAccountUseCase)
        private readonly getAccountUseCase:
            GetAccountUseCase,

        @inject(ApproveAccountUseCase)
        private readonly approveAccountUseCase:
            ApproveAccountUseCase,

        @inject(RejectAccountUseCase)
        private readonly rejectAccountUseCase:
            RejectAccountUseCase

    ) {}


    // List accounts

    listAccounts = async (

        req: Request,

        res: Response,

        next: NextFunction

    ): Promise<void> => {

        try {

            const dto =
                listAccountsSchema.parse(req.query);


            const result =
                await this.listAccountsUseCase.execute(dto);


            res.status(200).json({

                success: true,

                message: "Accounts retrieved successfully",

                data: result

            });

        } catch (error) {

            next(error);

        }

    };


    // Get account details

    getAccount = async (

        req: Request,

        res: Response,

        next: NextFunction

    ): Promise<void> => {

        try {

            const { accountId } =
                accountIdSchema.parse(req.params);


            const result =
                await this.getAccountUseCase.execute({

                    accountId

                });


            res.status(200).json({

                success: true,

                message: "Account retrieved successfully",

                data: result

            });

        } catch (error) {

            next(error);

        }

    };


    // Approve account

    approveAccount = async (

        req: Request,

        res: Response,

        next: NextFunction

    ): Promise<void> => {

        try {

            const { accountId } =
                accountIdSchema.parse(req.params);


            const adminId = req.user?.sub;


            if (!adminId) {

                throw new AppError(
                    "Authentication required",
                    "UNAUTHORIZED"
                );

            }


            const result =
                await this.approveAccountUseCase.execute({

                    accountId,

                    adminId

                });


            res.status(200).json({

                success: true,

                message: "Account approved successfully",

                data: result

            });

        } catch (error) {

            next(error);

        }

    };


    // Reject account

    rejectAccount = async (

        req: Request,

        res: Response,

        next: NextFunction

    ): Promise<void> => {

        try {

            const { accountId } =
                accountIdSchema.parse(req.params);


            const { reason } =
                rejectAccountSchema.parse(req.body);


            const adminId = req.user?.sub;


            if (!adminId) {

                throw new AppError(
                    "Authentication required",
                    "UNAUTHORIZED"
                );

            }


            const result =
                await this.rejectAccountUseCase.execute({

                    accountId,

                    adminId,

                    reason

                });


            res.status(200).json({

                success: true,

                message: "Account rejected successfully",

                data: result

            });

        } catch (error) {

            next(error);

        }

    };

}
