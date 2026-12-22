import { Router } from "express";

import { SERVICES } from "../config/services";

import {
    authenticate
} from "../middlewares/authMiddleware";

import {
    authorize
} from "../middlewares/roleMiddleware";

import {
    createServiceProxy
} from "../proxy/serviceProxy";

import authRoutes from "./authRoutes";


const router = Router();


// ========================================
// AUTH SERVICE
// ========================================

router.use(

    SERVICES.AUTH.path,

    authRoutes

);


// ========================================
// USER SERVICE
// ========================================

router.use(

    SERVICES.USER.path,

    authenticate,

    authorize("USER"),

    createServiceProxy(SERVICES.USER)

);


// ========================================
// VENDOR SERVICE
// ========================================

router.use(

    SERVICES.VENDOR.path,

    authenticate,

    createServiceProxy(SERVICES.VENDOR)

);


// ========================================
// PRODUCT SERVICE
// ========================================

const productProxy = createServiceProxy(

    SERVICES.PRODUCT

);


// Public product browsing

router.get(

    "/products",

    productProxy

);


router.get(

    "/products/:productId",

    productProxy

);


// Other product operations require login

router.use(

    SERVICES.PRODUCT.path,

    authenticate,

    productProxy

);


// ========================================
// SHOPPING SERVICE
// ========================================

router.use(

    SERVICES.SHOPPING.path,

    authenticate,

    authorize("USER"),

    createServiceProxy(SERVICES.SHOPPING)

);


// ========================================
// ORDER SERVICE
// ========================================

router.use(

    SERVICES.ORDER.path,

    authenticate,

    createServiceProxy(SERVICES.ORDER)

);


// ========================================
// PAYMENT SERVICE
// ========================================

router.use(

    SERVICES.PAYMENT.path,

    authenticate,

    createServiceProxy(SERVICES.PAYMENT)

);


// ========================================
// DELIVERY SERVICE
// ========================================

const deliveryProxy = createServiceProxy(

    SERVICES.DELIVERY

);


// Future delivery application submission.
// Public according to the proposed application API.

router.post(

    "/delivery/applications",

    deliveryProxy

);


// Admin delivery application management

router.use(

    "/delivery/admin",

    authenticate,

    authorize("ADMIN"),

    deliveryProxy

);


// Other delivery operations

router.use(

    SERVICES.DELIVERY.path,

    authenticate,

    deliveryProxy

);


// ========================================
// NOTIFICATION SERVICE
// ========================================

router.use(

    SERVICES.NOTIFICATION.path,

    authenticate,

    createServiceProxy(SERVICES.NOTIFICATION)

);


// ========================================
// SUPPORT SERVICE
// ========================================

router.use(

    SERVICES.SUPPORT.path,

    authenticate,

    createServiceProxy(SERVICES.SUPPORT)

);


// ========================================
// SEARCH SERVICE
// ========================================

router.get(

    "/search",

    createServiceProxy(SERVICES.SEARCH)

);


export default router;