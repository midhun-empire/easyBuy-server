import Redis from "ioredis";

import { env } from "../config/env";

export const redisClient = new Redis(
    env.REDIS_URL,
    {
        lazyConnect: true,

        maxRetriesPerRequest: 3,

        enableOfflineQueue: false,

        connectTimeout: 5000
    }
);

redisClient.on("error", (error) => {

    console.error(
        "Redis connection error:",
        error.message
    );
});

export async function connectRedis(): Promise<void> {

    if (redisClient.status === "wait") {

        await redisClient.connect();
    }

    await redisClient.ping();

    console.log("Redis connected successfully");
}

export async function disconnectRedis(): Promise<void> {

    if (redisClient.status === "ready") {

        await redisClient.quit();

    } else {

        redisClient.disconnect();
    }

    console.log("Redis disconnected");
}