import "reflect-metadata";

import type { Server } from "node:http";

import { createPublicKey } from "node:crypto";

import app from "./app";

import { env } from "./infrastructure/config/env";

import {
    connectMongoDB,
    disconnectMongoDB
} from "./infrastructure/database/mongodb";

import {
    startUserEventConsumer,
    stopUserEventConsumer
} from "./infrastructure/messaging/UserEventConsumer";

import {
    UserModel
} from "./infrastructure/models/UserModel";

let server: Server | undefined;

let shuttingDown = false;

async function startServer(): Promise<void> {

    try {

        const publicKey =
            createPublicKey(env.JWT_PUBLIC_KEY);

        if (publicKey.asymmetricKeyType !== "rsa") {

            throw new Error("Invalid RSA public key");
        }

        await connectMongoDB();

        await UserModel.init();

        await startUserEventConsumer();

        await new Promise<void>((resolve, reject) => {

            const httpServer = app.listen(
                env.PORT,
                "0.0.0.0",
                () => resolve()
            );

            server = httpServer;

            httpServer.once("error", reject);
        });

        console.log(
            `User Service running on port ${env.PORT}`
        );

        console.log(
            `Environment: ${env.NODE_ENV}`
        );

        console.log(
            `Health check: http://localhost:${env.PORT}/health`
        );

    } catch (error) {

        console.error(
            "User Service startup failed",
            error
        );

        await stopUserEventConsumer()
            .catch(console.error);

        await disconnectMongoDB()
            .catch(console.error);

        process.exit(1);
    }
}

async function shutdown(
    signal: string
): Promise<void> {

    if (shuttingDown) return;

    shuttingDown = true;

    console.log(
        `${signal} received. Shutting down...`
    );

    const timer = setTimeout(() => {

        process.exit(1);

    }, 10000);

    timer.unref();

    try {

        const httpServer = server;

        if (httpServer) {

            await new Promise<void>((resolve, reject) => {

                httpServer.close(error => {

                    if (error) {

                        reject(error);

                        return;
                    }

                    resolve();
                });
            });
        }

        await stopUserEventConsumer();

        await disconnectMongoDB();

        clearTimeout(timer);

        process.exit(0);

    } catch (error) {

        console.error("Shutdown failed", error);

        process.exit(1);
    }
}

process.on("SIGINT", () => {

    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {

    void shutdown("SIGTERM");
});

void startServer();