import "reflect-metadata";

import type { Server } from "http";

import { createPublicKey } from "crypto";

import app from "./app";

import { env } from "./infrastructure/config/env";

import {connectMongoDB, disconnectMongoDB} from "./infrastructure/database/mongodb";

import { VendorModel } from "./infrastructure/database/models/VendorModel";

import { startVendorEventConsumer,stopVendorEventConsumer} from "./infrastructure/messaging/VendorEventConsumer";

let server: Server | undefined;

let shuttingDown = false;

async function startServer(): Promise<void> {
  try {
    const publicKey = createPublicKey(env.JWT_PUBLIC_KEY);

    if (publicKey.asymmetricKeyType !== "rsa") {
      throw new Error("Invalid RSA public key");
    }

    await connectMongoDB();

    await VendorModel.init();

    await startVendorEventConsumer();

    await new Promise<void>((resolve, reject) => {
      server = app.listen(
        env.PORT,

        "0.0.0.0",

        () => resolve(),
      );

      server.once("error", reject);
    });

    console.log(`Vendor Service running on port ${env.PORT}`);

    console.log(`Environment: ${env.NODE_ENV}`);

    console.log(`Health check: http://localhost:${env.PORT}/health`);
  } catch (error) {
    console.error("Vendor Service startup failed", error);

    await shutdown(1);
  }
}

async function shutdown(exitCode = 0): Promise<void> {
  if (shuttingDown) return;

  shuttingDown = true;

  const timer = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timer.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await stopVendorEventConsumer();

    await disconnectMongoDB();

    clearTimeout(timer);

    process.exit(exitCode);
  } catch (error) {
    console.error("Shutdown failed", error);

    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});

void startServer();
