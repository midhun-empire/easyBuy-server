import { Router } from "express";

import { SERVICES } from "../config/services";

import { authenticate } from "../middlewares/authMiddleware";

import { authorize } from "../middlewares/roleMiddleware";

import { createServiceProxy } from "../proxy/serviceProxy";

import authRoutes from "./authRoutes";

const router = Router();

// ========================================
// AUTH SERVICE
// ========================================

router.use(
    SERVICES.AUTH.path,
    authRoutes,
);

// ========================================
// USER SERVICE
// ========================================

const userProxy = createServiceProxy(SERVICES.USER);

// ========================================
// ADMIN CUSTOMER MANAGEMENT
// ========================================

// Get all customers

router.get(
    "/users/admin/customers",
    authenticate,
    authorize("ADMIN"),
    userProxy,
);

// Get customer statistics

router.get(
    "/users/admin/statistics",
    authenticate,
    authorize("ADMIN"),
    userProxy,
);

// Get individual customer details

router.get(
    "/users/admin/customers/:accountId",
    authenticate,
    authorize("ADMIN"),
    userProxy,
);

// Block customer

router.patch(
    "/users/admin/customers/:accountId/block",
    authenticate,
    authorize("ADMIN"),
    userProxy,
);

// Unblock customer

router.patch(
    "/users/admin/customers/:accountId/unblock",
    authenticate,
    authorize("ADMIN"),
    userProxy,
);

// Prevent unknown admin routes from falling
// through to normal customer routes

router.use(
    "/users/admin",
    (_req, res) => {

        res.status(404).json({
            success: false,
            message: "Admin endpoint not found",
            code: "NOT_FOUND",
        });

    },
);

// ========================================
// NORMAL CUSTOMER OPERATIONS
// ========================================

router.use(
    SERVICES.USER.path,
    authenticate,
    authorize("USER"),
    userProxy,
);

// ========================================
// VENDOR SERVICE
// ========================================

const vendorProxy = createServiceProxy(
    SERVICES.VENDOR
);

router.use(

    SERVICES.VENDOR.path,

    authenticate,

    authorize("VENDOR"),

    vendorProxy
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
    productProxy,
);

router.get(
    "/products/:productId",
    productProxy,
);

// Other product operations require login

router.use(
    SERVICES.PRODUCT.path,
    authenticate,
    productProxy,
);

// ========================================
// SHOPPING SERVICE
// ========================================

router.use(
    SERVICES.SHOPPING.path,
    authenticate,
    authorize("USER"),
    createServiceProxy(SERVICES.SHOPPING),
);

// ========================================
// ORDER SERVICE
// ========================================

router.use(
    SERVICES.ORDER.path,
    authenticate,
    createServiceProxy(SERVICES.ORDER),
);

// ========================================
// PAYMENT SERVICE
// ========================================

router.use(
    SERVICES.PAYMENT.path,
    authenticate,
    createServiceProxy(SERVICES.PAYMENT),
);

// ========================================
// DELIVERY SERVICE
// ========================================

const deliveryProxy = createServiceProxy(
    SERVICES.DELIVERY
);

// Public delivery application submission

router.post(
    "/delivery/applications",
    deliveryProxy,
);

// Admin delivery application management

router.use(
    "/delivery/admin",
    authenticate,
    authorize("ADMIN"),
    deliveryProxy,
);

// Other delivery operations

router.use(
    SERVICES.DELIVERY.path,
    authenticate,
    deliveryProxy,
);

// ========================================
// NOTIFICATION SERVICE
// ========================================

router.use(
    SERVICES.NOTIFICATION.path,
    authenticate,
    createServiceProxy(SERVICES.NOTIFICATION),
);

// ========================================
// SUPPORT SERVICE
// ========================================

router.use(
    SERVICES.SUPPORT.path,
    authenticate,
    createServiceProxy(SERVICES.SUPPORT),
);

// ========================================
// SEARCH SERVICE
// ========================================

router.get(
    "/search",
    createServiceProxy(SERVICES.SEARCH),
);

export default router;