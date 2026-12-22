import { rateLimit } from "express-rate-limit";

import { RedisStore } from "rate-limit-redis";

import { redisClient } from "../infrastructure/redis";

import { env } from "../config/env";


function createRedisStore(prefix: string) {

    return new RedisStore({

        prefix,

        sendCommand: (...args: string[]) =>

            redisClient.call(

                args[0],

                ...args.slice(1)

            ) as Promise<any>

    });

}


export const generalRateLimiter = rateLimit({

    windowMs: env.RATE_LIMIT_WINDOW_MS,

    limit: env.RATE_LIMIT_MAX,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    store: createRedisStore(
        "easybuy:gateway:general:"
    ),

    passOnStoreError: false,

    handler: (req, res) => {

        res.status(429).json({

            success: false,

            message:
                "Too many requests. Please try again later.",

            code: "RATE_LIMIT_EXCEEDED",

            requestId: req.requestId

        });

    }

});


export const authRateLimiter = rateLimit({

    windowMs: env.RATE_LIMIT_WINDOW_MS,

    limit: env.AUTH_RATE_LIMIT_MAX,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    store: createRedisStore(
        "easybuy:gateway:auth:"
    ),

    passOnStoreError: false,

    handler: (req, res) => {

        res.status(429).json({

            success: false,

            message:
                "Too many authentication requests. Please try again later.",

            code: "AUTH_RATE_LIMIT_EXCEEDED",

            requestId: req.requestId

        });

    }

});