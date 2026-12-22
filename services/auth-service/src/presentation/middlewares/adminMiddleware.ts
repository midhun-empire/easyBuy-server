import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Role } from "@easybuy/common";

import { AccountStatus } from "../../domain/enums/AccountStatus";

import { AppError } from "../../domain/errors/AppError";

import { AccountModel } from "../../infrastructure/database/models/AccountModel";


export const adminMiddleware = async ( req: Request,  res: Response, next: NextFunction): Promise<void> => {

    try {

        const user = req.user;


        if (!user) {

            throw new AppError(
                "Authentication required",
                "UNAUTHORIZED"
            );

        }


        if (user.role !== Role.ADMIN) {

            throw new AppError(
                "Admin access required",
                "FORBIDDEN"
            );

        }


        const admin = await AccountModel.findOne({

            _id: user.sub,

            role: Role.ADMIN,

            status: AccountStatus.ACTIVE,

            isEmailVerified: true,

            deletedAt: null

        }).select("_id").lean();


        if (!admin) {

            throw new AppError(
                "Admin account is not active",
                "FORBIDDEN"
            );

        }


        next();

    } catch (error) {

        next(error);

    }

};