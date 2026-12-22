import { Router } from "express";
import { container } from "tsyringe";

import { Role } from "@easybuy/common";

import {
    ContactChangeController
} from "../controllers/ContactChangeController";

import {
    authenticate
} from "../middlewares/authMiddleware";

import type {
    ITokenService
} from "../../application/services/ITokenService";

import { AppError } from "../../domain/errors/AppError";

import { TOKENS } from "../../di/tokens";

export function createContactChangeRoutes() {

    const router = Router();

    const controller = container.resolve(
        ContactChangeController
    );

    const tokenService = container.resolve<ITokenService>(
        TOKENS.TokenService
    );

    router.use(
        "/change-email",
        authenticate(tokenService)
    );

    router.use(
        "/change-phone",
        authenticate(tokenService)
    );

    const authorizeCustomer: import("express").RequestHandler =
        (req, res, next) => {

            if (req.user?.role !== Role.USER) {

                return next(
                    new AppError(
                        "Access denied",
                        "FORBIDDEN"
                    )
                );
            }

            res.setHeader("Cache-Control", "no-store");

            next();
        };

    router.use("/change-email", authorizeCustomer);
    router.use("/change-phone", authorizeCustomer);

    router.post(
        "/change-email/request",
        controller.request("email")
    );

    router.post(
        "/change-email/verify",
        controller.verify("email")
    );

    router.post(
        "/change-email/resend",
        controller.resend("email")
    );

    router.post(
        "/change-phone/request",
        controller.request("phone")
    );

    router.post(
        "/change-phone/verify",
        controller.verify("phone")
    );

    router.post(
        "/change-phone/resend",
        controller.resend("phone")
    );

    return router;
}