import { Router } from "express";

import { container } from "tsyringe";

import { AdminCustomerController } from "../controllers/AdminCustomerController";

import { authenticate } from "../middlewares/authMiddleware";

import { adminMiddleware } from "../middlewares/adminMiddleware";

export function createAdminCustomerRoutes(): Router {
  const router = Router();

  const controller = container.resolve(AdminCustomerController);

  router.use(authenticate, adminMiddleware);

  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");

    next();
  });

  router.get("/customers", controller.listCustomers);

  router.get("/statistics", controller.getStatistics);

  router.get("/customers/:accountId", controller.getCustomerDetails);

  router.patch("/customers/:accountId/block", controller.blockCustomer);

  router.patch("/customers/:accountId/unblock", controller.unblockCustomer);

  return router;
}
