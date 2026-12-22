import Redis from "ioredis";

import { env } from "../config/env";

export const redisClient = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,

    connectTimeout: 10000,

    retryStrategy(times) {
        return Math.min(times * 200, 3000);
    }
});

redisClient.on("connect", () => {
    console.log("Redis connection established");
});

redisClient.on("ready", () => {
    console.log("Redis client ready");
});

redisClient.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

redisClient.on("close", () => {
    console.log("Redis connection closed");
});