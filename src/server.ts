import "reflect-metadata";

import type { Server } from "node:http";

import app from "./app";

import { env } from "./infrastructure/config/env";

import {
    connectMongoDB,
    disconnectMongoDB
} from "./infrastructure/database /mongoDb";

import {
    AccountModel
} from "./infrastructure/database /models/AccountModel";

import {
    connectRedis,
    disconnectRedis
} from "./infrastructure/redis/redisCLient";

import {
    rabbitMQPublisher
} from "./di/container";


let server: Server | undefined;

let isShuttingDown = false;


// ========================================
// Graceful shutdown
// ========================================

async function shutdown(
    exitCode: number = 0
): Promise<void> {

    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log("Shutting down Auth Service...");

    const forceShutdown = setTimeout(() => {

        console.error("Graceful shutdown timed out");

        process.exit(1);

    }, 10000);

    forceShutdown.unref();

    try {

        // Stop accepting HTTP requests

        if (server?.listening) {

            await new Promise<void>((resolve, reject) => {

                server!.close((error) => {

                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });
        }

    } catch (error) {

        console.error("HTTP server shutdown failed");

        exitCode = 1;

    } finally {

        // Disconnect infrastructure services

        const results = await Promise.allSettled([

            rabbitMQPublisher.disconnect(),

            disconnectRedis(),

            disconnectMongoDB()
        ]);

        if (
            results.some(
                (result) => result.status === "rejected"
            )
        ) {

            console.error("Infrastructure shutdown failed");

            exitCode = 1;
        }

        clearTimeout(forceShutdown);

        console.log("Auth Service stopped");

        process.exitCode = exitCode;
    }
}


// ========================================
// Bootstrap application
// ========================================

async function bootstrap(): Promise<void> {

    try {

        // Connect MongoDB

        await connectMongoDB();

        // Initialize account indexes

        await AccountModel.init();

        // Connect Redis

        await connectRedis();

        // Connect RabbitMQ

        await rabbitMQPublisher.connect();

        // Start HTTP server

      await new Promise<void>((resolve, reject) => {
    server = app.listen(
        env.PORT,
        "0.0.0.0",
        (error?: Error) => {
            if (error) {
                reject(error);
                return;
            }

            resolve();
        }
    );
});

        console.log(
            `Auth Service running on port ${env.PORT}`
        );

        console.log(
            `Environment: ${env.NODE_ENV}`
        );

        console.log(
            `Health check: http://localhost:${env.PORT}/health`
        );

    } catch (error) {

        console.error(
            "Auth Service startup failed:",
            error
        );

        await shutdown(1);
    }
}


// ========================================
// Handle termination signals
// ========================================

process.once("SIGINT", () => {

    void shutdown();
});

process.once("SIGTERM", () => {

    void shutdown();
});


// ========================================
// Start application
// ========================================

void bootstrap();