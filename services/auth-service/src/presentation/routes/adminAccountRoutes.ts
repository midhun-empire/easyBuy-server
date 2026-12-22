// import { Router } from "express";

// import { container } from "tsyringe";

// import {
//     AdminAccountController
// } from "../controllers/AdminAccountController";

// import {authenticate} from "../middlewares/authMiddleware";

// import {
//     adminMiddleware
// } from "../middlewares/adminMiddleware";


// export function createAdminAccountRoutes(): Router {

//     const router = Router();


//     const controller = container.resolve(
//         AdminAccountController
//     );

//         // Temporary debugging middleware

//     router.use((req, _res, next) => {

//         console.log("Admin route reached:", req.method, req.originalUrl);

//         next();

//     });


//     // Protect every admin account route

//     router.use(
//         authenticate,
//         adminMiddleware
//     );


//     router.get(

//         "/accounts",

//         controller.listAccounts

//     );


//     router.get(

//         "/accounts/:accountId",

//         controller.getAccount

//     );


//     router.patch(

//         "/accounts/:accountId/approve",

//         controller.approveAccount

//     );


//     router.patch(

//         "/accounts/:accountId/reject",

//         controller.rejectAccount

//     );


//     return router;

// }





import { Router } from "express";

import { container } from "tsyringe";

import {
    AdminAccountController
} from "../controllers/AdminAccountController";

import {
    authenticate
} from "../middlewares/authMiddleware";

import {
    adminMiddleware
} from "../middlewares/adminMiddleware";

import type {
    ITokenService
} from "../../application/services/ITokenService";

import {
    TOKENS
} from "../../di/tokens";


export function createAdminAccountRoutes(): Router {

    const router = Router();


    // Resolve controller

    const controller = container.resolve(
        AdminAccountController
    );


    // Resolve token service

    const tokenService = container.resolve<ITokenService>(
        TOKENS.TokenService
    );


    // Debugging middleware

    router.use((req, res, next) => {

        console.log(
            "[1] Admin route reached:",
            req.method,
            req.originalUrl
        );

        res.on("finish", () => {

            console.log(
                "[RESPONSE]",
                res.statusCode
            );

        });

        next();

    });


    // Authentication

    router.use(authenticate(tokenService));


    router.use((req, _res, next) => {

        console.log("[2] Authentication successful");

        console.log("Role:", req.user?.role);

        next();

    });


    // Admin authorization

    router.use(adminMiddleware);


    router.use((_req, _res, next) => {

        console.log("[3] Admin authorization successful");

        next();

    });


    // List accounts

    router.get(
        "/accounts",
        controller.listAccounts
    );


    // Get account details

    router.get(
        "/accounts/:accountId",
        controller.getAccount
    );


    // Approve account

    router.patch(
        "/accounts/:accountId/approve",
        controller.approveAccount
    );


    // Reject account

    router.patch(
        "/accounts/:accountId/reject",
        controller.rejectAccount
    );


    return router;

}



