import { Router } from "express";

import { container } from "tsyringe";

import { VendorController } from "../controllers/VendorController";

import { authenticate, authorizeVendor } from "../middlewares/authMiddleware";

import { uploadStoreLogo } from "../middlewares/uploadMiddleware";

export function createVendorRoutes(): Router {
  const router = Router();

  const controller = container.resolve(VendorController);

  router.use(
    authenticate,

    authorizeVendor,
  );

  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");

    next();
  });

  router.get(
    "/profile",

    controller.getProfile,
  );

  router.patch(
    "/profile",

    controller.updateProfile,
  );

  router.put(
    "/profile/address",

    controller.updateAddress,
  );

  router.put(
    "/profile/operating-hours",

    controller.updateOperatingHours,
  );

  router.patch(
    "/profile/store-status",

    controller.updateStoreStatus,
  );

  router.post(
    "/profile/logo",

    uploadStoreLogo,

    controller.uploadLogo,
  );

  router.delete(
    "/profile/logo",

    controller.deleteLogo,
  );

  return router;
}
