import express from "express";

import cors from "cors";

import helmet from "helmet";

import pinoHttp from "pino-http";

import { env } from "./config/env";

import { logger } from "./infrastructure/logger";

import { redisClient } from "./infrastructure/redis";

import {
    requestIdMiddleware
} from "./middlewares/requestIdMiddleware";

import {
    generalRateLimiter
} from "./middlewares/rateLimitMiddleware";

import {
    errorMiddleware
} from "./middlewares/errorMiddleware";

import gatewayRoutes from "./routes/gatewayRoutes";


const app = express();


app.disable("x-powered-by");


// Do not trust arbitrary forwarded IP headers.

app.set("trust proxy", false);


// ========================================
// REQUEST ID
// ========================================

app.use(requestIdMiddleware);


// ========================================
// HTTP LOGGING
// ========================================

app.use(

    pinoHttp({

        logger,

        genReqId: (req) =>

            (req as express.Request).requestId!,

        serializers: {

            req: (req) => ({

                id: req.id,

                method: req.method,

                url: req.url?.split("?")[0]

            }),

            res: (res) => ({

                statusCode: res.statusCode

            })

        }

    })

);


// ========================================
// SECURITY
// ========================================

app.use(helmet());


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
            "Authorization",
            "Idempotency-Key"
        ],

        exposedHeaders: [
            "X-Request-ID",
            "RateLimit",
            "RateLimit-Policy",
            "Retry-After"
        ]

    })

);


// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (_req, res) => {

    res.status(200).json({

        success: true,

        service: "api-gateway",

        status: "running",

        timestamp: new Date().toISOString(),

        uptime: process.uptime()

    });

});


// Readiness check

app.get("/ready", async (_req, res) => {

    try {

        await redisClient.ping();

        res.status(200).json({

            success: true,

            status: "ready"

        });

    } catch {

        res.status(503).json({

            success: false,

            status: "not_ready"

        });

    }

});


// ========================================
// RATE LIMITING
// ========================================

app.use("/api", generalRateLimiter);


// ========================================
// API GATEWAY ROUTES
// ========================================

app.use(

    "/api/v1",

    gatewayRoutes

);


// ========================================
// NOT FOUND
// ========================================

app.use((req, res) => {

    res.status(404).json({

        success: false,

        message: "API endpoint not found",

        code: "ROUTE_NOT_FOUND",

        requestId: req.requestId

    });

});


// ========================================
// ERROR HANDLING
// ========================================

app.use(errorMiddleware);


export default app;