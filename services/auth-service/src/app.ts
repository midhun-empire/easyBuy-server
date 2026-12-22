import express from "express";

import cors from "cors";

import helmet from "helmet";

import cookieParser from "cookie-parser";

import { env } from "./infrastructure/config/env";

import authRoutes from "./presentation/routes/authRoutes";

import {
    errorMiddleware
} from "./presentation/middlewares/errorMiddleware";

import {
    generalRateLimiter
} from "./presentation/middlewares/rateLimitMiddleware";

import { createAdminAccountRoutes } from
    "./presentation/routes/adminAccountRoutes";

    import {
    createContactChangeRoutes
} from "./presentation/routes/contactChangeRoutes";


const app = express();


// ========================================
// Disable unnecessary Express information
// ========================================

app.disable("x-powered-by");


// ========================================
// Security headers
// ========================================

app.use(helmet());


// ========================================
// CORS configuration
// ========================================

app.use(
    cors({

        origin: env.CORS_ORIGIN,

        credentials: true,

        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],

        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);


// ========================================
// General rate limiting
// ========================================

app.use("/api", generalRateLimiter);


// ========================================
// Request body parsing
// ========================================

app.use(
    express.json({
        limit: "100kb"
    })
);

app.use(
    express.urlencoded({
        extended: false,
        limit: "100kb"
    })
);


// ========================================
// Cookie parser
// ========================================

app.use(cookieParser());


// ========================================
// Health check
// ========================================

app.get("/health", (_req, res) => {

    res.status(200).json({

        success: true,

        service: "auth-service",

        status: "running",

        timestamp: new Date().toISOString()
    });
});

// Admin account routes
app.use("/api/v1/auth/admin", createAdminAccountRoutes());

// ========================================
// Authentication routes
// ========================================

app.use("/api/v1/auth", authRoutes);

app.use(
    "/api/v1/auth",
    createContactChangeRoutes()
);


// ========================================
// Route not found
// ========================================

app.use((_req, res) => {

    res.status(404).json({

        success: false,

        message: "Route not found",

        code: "ROUTE_NOT_FOUND"
    });
});


// ========================================
// Global error middleware
// ========================================

app.use(errorMiddleware);


export default app;