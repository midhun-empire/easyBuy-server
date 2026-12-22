import { Router } from "express";

import { container } from "tsyringe";

import {
    UserController
} from "../controllers/UserController";

import {
    authenticate,
    authorizeCustomer
} from "../middlewares/authMiddleware";

import {
    uploadProfileImage
} from "../middlewares/uploadMiddleware";

export function createUserRoutes(): Router {

    const router = Router();

    const controller =
        container.resolve(UserController);

    router.use(
        authenticate,
        authorizeCustomer
    );

    router.use((_req, res, next) => {

        res.setHeader("Cache-Control", "no-store");

        next();
    });

    router.get(
        "/profile",
        controller.getProfile
    );

    router.patch(
        "/profile",
        controller.updateProfile
    );

    router.post(
        "/profile/image",
        uploadProfileImage,
        controller.uploadProfileImage
    );

    router.delete(
        "/profile/image",
        controller.deleteProfileImage
    );

    return router;
}