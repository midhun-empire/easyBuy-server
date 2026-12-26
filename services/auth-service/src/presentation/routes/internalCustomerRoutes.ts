import { Router } from "express";

import { container } from "tsyringe";

import { AdminCustomerController } from "../controllers/AdminCustomerController";

import { authenticate } from "../middlewares/authMiddleware";

import { adminMiddleware } from "../middlewares/adminMiddleware";

import type { ITokenService } from "../../application/services/ITokenService";

import { TOKENS } from "../../di/tokens";

export function createInternalCustomerRoutes(): Router {
    
  const router = Router();

  const controller = container.resolve(AdminCustomerController);

  const tokenService = container.resolve<ITokenService>(TOKENS.TokenService);

  router.use(authenticate(tokenService), adminMiddleware);

  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  router.get("/", controller.listCustomers);

  router.get("/statistics", controller.getStatistics);

  router.get("/:accountId", controller.getCustomer);

  router.patch("/:accountId/block", controller.blockCustomer);

  router.patch("/:accountId/unblock", controller.unblockCustomer);

  return router;
}
