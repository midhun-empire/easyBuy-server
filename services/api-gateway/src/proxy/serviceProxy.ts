import {
    createProxyMiddleware
} from "http-proxy-middleware";

import type {
    Request,
    Response,
    RequestHandler
} from "express";

import type {
    ServiceConfig
} from "../config/services";

import { env } from "../config/env";

import { logger } from "../infrastructure/logger";

import { GatewayError } from "../errors/GatewayError";


export function createServiceProxy(

    service: ServiceConfig

): RequestHandler {


    if (!service.url) {

        return (_req, _res, next) => {

            next(

                new GatewayError(

                    503,

                    "SERVICE_NOT_CONFIGURED",

                    `${service.name} is not available yet`

                )

            );

        };

    }


    return createProxyMiddleware<Request, Response>({

        target: service.url,

        changeOrigin: true,

        xfwd: false,

        proxyTimeout: env.PROXY_TIMEOUT_MS,

        timeout: env.PROXY_TIMEOUT_MS,


        // Preserve the original API endpoint.

        pathRewrite: (_path, req) => {

            return req.originalUrl;

        },


        on: {


            // Before forwarding the request

            proxyReq: (proxyReq, req) => {


                // Remove untrusted client identity headers.

                const untrustedHeaders = [

                    "x-user-id",

                    "x-user-role",

                    "x-session-id",

                    "x-internal-service",

                    "x-delivery-review-secret",

                    "x-forwarded-for",

                    "x-forwarded-host",

                    "x-forwarded-proto",

                    "x-forwarded-port",

                    "x-real-ip",

                    "forwarded"

                ];


                for (const header of untrustedHeaders) {

                    proxyReq.removeHeader(header);

                }


                if (req.requestId) {

                    proxyReq.setHeader(

                        "X-Request-ID",

                        req.requestId

                    );

                }


                logger.debug(

                    {
                        requestId: req.requestId,

                        method: req.method,

                        service: service.name,

                        path: req.path
                    },

                    "Forwarding request"

                );

            },


            // After receiving the service response

            proxyRes: (proxyRes, req) => {

                logger.debug(

                    {
                        requestId: req.requestId,

                        service: service.name,

                        statusCode: proxyRes.statusCode
                    },

                    "Upstream response received"

                );

            },


            // Handle connection failures

            error: (error, req, res) => {


                const errorCode = (

                    error as NodeJS.ErrnoException

                ).code;


                const isTimeout =

                    errorCode === "ETIMEDOUT" ||

                    errorCode === "ESOCKETTIMEDOUT";


                logger.error(

                    {
                        requestId: req.requestId,

                        service: service.name,

                        errorCode,

                        message: error.message
                    },

                    "Upstream service request failed"

                );


                if (!("writeHead" in res)) {

                    res.destroy();

                    return;

                }


                if (res.headersSent) {

                    res.destroy();

                    return;

                }


                res.writeHead(

                    isTimeout ? 504 : 502,

                    {
                        "Content-Type": "application/json"
                    }

                );


                res.end(

                    JSON.stringify({

                        success: false,

                        message: isTimeout

                            ? "Upstream service request timed out"

                            : "Upstream service is unavailable",

                        code: isTimeout

                            ? "GATEWAY_TIMEOUT"

                            : "BAD_GATEWAY",

                        requestId: req.requestId

                    })

                );

            }

        }

    });

}