import { z } from "zod";

const envSchema = z.object({

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(3001),

    MONGO_URI: z.string().min(1),


    REDIS_URL: z.string().min(1),
    CORS_ORIGIN: z.string().url(),


    JWT_PRIVATE_KEY: z.string().min(1),

    JWT_PUBLIC_KEY: z.string().min(1),

    JWT_ACCESS_EXPIRY: z.string()
        .regex(/^[1-9]\d*[smhd]$/)
        .default("15m"),

    JWT_ISSUER: z.string()
        .default("easybuy-auth"),

    JWT_AUDIENCE: z.string()
        .default("easybuy-api"),


    REFRESH_TOKEN_TTL: z.coerce.number()
        .int()
        .positive()
        .default(604800),


    BCRYPT_SALT_ROUNDS: z.coerce.number()
        .int()
        .min(10)
        .max(16)
        .default(12),


    OTP_TTL: z.coerce.number()
        .int()
        .positive()
        .default(300),

    OTP_RESEND_COOLDOWN: z.coerce.number()
        .int()
        .positive()
        .default(60),

    OTP_MAX_ATTEMPTS: z.coerce.number()
        .int()
        .positive()
        .default(5),

    OTP_SECRET: z.string().min(32),

    // SMTP
    SMTP_HOST: z.string().min(1),

    SMTP_PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(587),

    SMTP_USER: z.string().min(1),

    SMTP_PASS: z.string().min(1),

    SMTP_FROM: z.string().min(1),

    // RabbitMQ
    RABBITMQ_URL: z.string().min(1),

    RABBITMQ_EXCHANGE: z.string()
        .default("easybuy.events"),
    CONTACT_CHANGE_OTP_TTL: z.coerce.number()
        .int()
        .positive()
        .default(300),

    CONTACT_CHANGE_RESEND_COOLDOWN: z.coerce.number()
        .int()
        .positive()
        .default(60),

    CONTACT_CHANGE_MAX_ATTEMPTS: z.coerce.number()
        .int()
        .positive()
        .default(5),



});

const result = envSchema.safeParse(process.env);

if (!result.success) {

    console.error(
        "Invalid environment configuration:",
        result.error.issues.map(issue => ({
            field: issue.path.join("."),
            message: issue.message
        }))
    );

    throw new Error("Environment validation failed");
}

export const env = result.data;