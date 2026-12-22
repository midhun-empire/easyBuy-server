import Redis from "ioredis";

import { env } from "../config/env";

import { logger } from "./logger";


export const redisClient = new Redis(

    env.REDIS_URL,

    {
        lazyConnect: true,

        maxRetriesPerRequest: 1,

        enableOfflineQueue: false,

        connectTimeout: 5000,

        retryStrategy: (times) => {

            return Math.min(times * 200, 3000);

        }
    }

);


redisClient.on("ready", () => {

    logger.info("Redis connected successfully");

});


redisClient.on("error", (error) => {

    logger.error(
        { error: error.message },
        "Redis connection error"
    );

});


redisClient.on("close", () => {

    logger.warn("Redis connection closed");

});


export async function connectRedis(): Promise<void> {

    if (redisClient.status === "wait") {

        await redisClient.connect();

    }

    await redisClient.ping();

}


export async function disconnectRedis(): Promise<void> {

    if (redisClient.status === "ready") {

        await redisClient.quit();

    } else {

        redisClient.disconnect();

    }

}