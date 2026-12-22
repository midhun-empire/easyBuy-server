import { z } from "zod";

const envSchema = z.object({

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number().int().positive().default(4000),

    CORS_ORIGIN: z.string().url(),

    REDIS_URL: z.string().min(1),

    JWT_PUBLIC_KEY: z.string().min(1),

    JWT_ISSUER: z.string().default("easybuy-auth"),

    JWT_AUDIENCE: z.string().default("easybuy-api"),

    AUTH_SERVICE_URL: z.string().url(),

    USER_SERVICE_URL: z.string().url().optional(),

    VENDOR_SERVICE_URL: z.string().url().optional(),

    PRODUCT_SERVICE_URL: z.string().url().optional(),

    SHOPPING_SERVICE_URL: z.string().url().optional(),

    ORDER_SERVICE_URL: z.string().url().optional(),

    PAYMENT_SERVICE_URL: z.string().url().optional(),

    DELIVERY_SERVICE_URL: z.string().url().optional(),

    NOTIFICATION_SERVICE_URL: z.string().url().optional(),

    SUPPORT_SERVICE_URL: z.string().url().optional(),

    SEARCH_SERVICE_URL: z.string().url().optional(),

    RATE_LIMIT_WINDOW_MS: z.coerce.number()
        .int()
        .positive()
        .default(60000),

    RATE_LIMIT_MAX: z.coerce.number()
        .int()
        .positive()
        .default(300),

    AUTH_RATE_LIMIT_MAX: z.coerce.number()
        .int()
        .positive()
        .default(20),

    PROXY_TIMEOUT_MS: z.coerce.number()
        .int()
        .positive()
        .default(30000),

    LOG_LEVEL: z.enum([
        "fatal",
        "error",
        "warn",
        "info",
        "debug",
        "trace",
        "silent"
    ]).default("info")

});


const result = envSchema.safeParse(process.env);

if (!result.success) {

    console.error(
        "Invalid API Gateway environment variables",
        result.error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message
        }))
    );

    process.exit(1);

}


export const env = {

    ...result.data,

    JWT_PUBLIC_KEY:
        result.data.JWT_PUBLIC_KEY.replace(/\\n/g, "\n")

};


export type Env = typeof env;