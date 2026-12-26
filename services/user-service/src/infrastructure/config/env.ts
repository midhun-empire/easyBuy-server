import { z } from "zod";

const envSchema = z.object({

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number().int().positive().default(4002),

    MONGO_URI: z.string().min(1),

    JWT_PUBLIC_KEY: z.string().min(1),

    JWT_ISSUER: z.string().default("easybuy-auth"),

    JWT_AUDIENCE: z.string().default("easybuy-api"),

    RABBITMQ_URL: z.string().min(1),

    RABBITMQ_EXCHANGE: z.string().default("easybuy.events"),

    CLOUDINARY_CLOUD_NAME: z.string().min(1),

    CLOUDINARY_API_KEY: z.string().min(1),

    CLOUDINARY_API_SECRET: z.string().min(1),

    CORS_ORIGIN: z.string().url(),

    AUTH_SERVICE_URL: z.string().url(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {

    console.error(
        "Invalid environment variables:",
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