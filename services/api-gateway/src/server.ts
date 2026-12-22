import type { Server } from "node:http";
import type { Express } from "express";

import { createPublicKey } from "node:crypto";

import { env } from "./config/env";
import { logger } from "./infrastructure/logger";

import {
    connectRedis,
    disconnectRedis
} from "./infrastructure/redis";


let server: Server | undefined;

let shuttingDown = false;


// ========================================
// START SERVER
// ========================================

async function startServer(): Promise<void> {

    try {

        // Validate RSA public key

        const publicKey = createPublicKey(
            env.JWT_PUBLIC_KEY
        );

        if (publicKey.asymmetricKeyType !== "rsa") {

            throw new Error(
                "JWT_PUBLIC_KEY must be an RSA public key"
            );

        }


        // Connect Redis before initializing Express

        await connectRedis();


        // Load Express application after Redis connection

        const { default: app } = require("./app") as {
            default: Express;
        };


        // Start HTTP server

        await new Promise<void>((resolve, reject) => {

            const httpServer = app.listen(

                env.PORT,

                "0.0.0.0",

                () => resolve()

            );

            server = httpServer;

            httpServer.once("error", reject);

        });


        logger.info(

            {
                port: env.PORT,

                environment: env.NODE_ENV,

                healthCheck:
                    `http://localhost:${env.PORT}/health`
            },

            "API Gateway started successfully"

        );

    } catch (error) {

        logger.fatal(

            {
                message:
                    error instanceof Error
                        ? error.message
                        : "Unknown startup error"
            },

            "Failed to start API Gateway"

        );


        await disconnectRedis().catch(() => undefined);

        process.exit(1);

    }

}


// ========================================
// GRACEFUL SHUTDOWN
// ========================================

async function shutdown(signal: string): Promise<void> {

    if (shuttingDown) {

        return;

    }

    shuttingDown = true;


    logger.info(
        { signal },
        "Shutting down API Gateway"
    );


    const forceShutdown = setTimeout(() => {

        logger.error("Forced shutdown");

        process.exit(1);

    }, 10000);


    forceShutdown.unref();


    try {

        const httpServer = server;


        if (httpServer) {

            await new Promise<void>((resolve, reject) => {

                httpServer.close((error) => {

                    if (error) {

                        reject(error);

                        return;

                    }

                    resolve();

                });

            });

        }


        await disconnectRedis();

        clearTimeout(forceShutdown);


        logger.info(
            "API Gateway stopped successfully"
        );


        process.exit(0);

    } catch (error) {

        logger.error(

            { error },

            "Shutdown failed"

        );


        process.exit(1);

    }

}


// ========================================
// PROCESS SIGNALS
// ========================================

process.on("SIGTERM", () => {

    void shutdown("SIGTERM");

});


process.on("SIGINT", () => {

    void shutdown("SIGINT");

});


// ========================================
// START APPLICATION
// ========================================

void startServer();