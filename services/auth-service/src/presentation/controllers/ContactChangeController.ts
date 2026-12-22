import { injectable } from "tsyringe";
import type { Request, Response } from "express";

import {
    RequestContactChangeUseCase
} from "../../application/use-cases/RequestContactChangeUseCase";

import {
    VerifyContactChangeUseCase
} from "../../application/use-cases/VerifyContactChangeUseCase";

import {
    ResendContactChangeUseCase
} from "../../application/use-cases/ResendContactChangeUseCase";

import type {
    ContactChangeType
} from "../../application/dto/contactChangeDto";

import {
    requestEmailChangeSchema,
    requestPhoneChangeSchema,
    verifyContactChangeSchema,
    resendContactChangeSchema
} from "../validators/contactChangeValidator";

@injectable()
export class ContactChangeController {

    constructor(
        private readonly requestUseCase: RequestContactChangeUseCase,
        private readonly verifyUseCase: VerifyContactChangeUseCase,
        private readonly resendUseCase: ResendContactChangeUseCase
    ) {}

    request = (type: ContactChangeType) => {

        return async (req: Request, res: Response) => {

            const body = type === "email"

                ? requestEmailChangeSchema.parse(req.body)

                : requestPhoneChangeSchema.parse(req.body);

            const newValue = "newEmail" in body
                ? body.newEmail
                : body.newPhone;

            const result = await this.requestUseCase.execute({

                accountId: req.user!.sub,
                sessionId: req.user!.sid,
                type,
                newValue,
                currentPassword: body.currentPassword

            });

            res.status(200).json({
                success: true,
                message: "Verification OTP sent successfully",
                data: result
            });
        };
    };

    verify = (type: ContactChangeType) => {

        return async (req: Request, res: Response) => {

            const body = verifyContactChangeSchema.parse(
                req.body
            );

            const result = await this.verifyUseCase.execute({

                accountId: req.user!.sub,
                sessionId: req.user!.sid,
                type,
                ...body

            });

            res.status(200).json({
                success: true,
                message: type === "email"
                    ? "Email updated successfully"
                    : "Phone number updated successfully",
                data: result
            });
        };
    };

    resend = (type: ContactChangeType) => {

        return async (req: Request, res: Response) => {

            const body = resendContactChangeSchema.parse(
                req.body
            );

            const result = await this.resendUseCase.execute({

                accountId: req.user!.sub,
                sessionId: req.user!.sid,
                type,
                ...body

            });

            res.status(200).json({
                success: true,
                message: "OTP resent successfully",
                data: result
            });
        };
    };
}