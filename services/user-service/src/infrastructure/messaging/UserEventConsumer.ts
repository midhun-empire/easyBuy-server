import amqp from "amqplib";

import { z } from "zod";

import { container } from "tsyringe";

import { Role } from "@easybuy/common";

import { env } from "../config/env";

import {
    CreateProfileUseCase
} from "../../application/use-cases/CreateProfileUseCase";

import {
    SyncContactUseCase
} from "../../application/use-cases/SyncContactUseCase";


// ========================================
// Account verification queue
// ========================================

const QUEUE_NAME =
    "easybuy.user.account-verified";

const FAILED_QUEUE =
    `${QUEUE_NAME}.failed`;

const ROUTING_KEY =
    "auth.account.verified";


// ========================================
// Contact update queue
// ========================================

const CONTACT_QUEUE =
    "easybuy.user.contact-updated";

const CONTACT_FAILED_QUEUE =
    `${CONTACT_QUEUE}.failed`;

const EMAIL_UPDATED =
    "auth.account.email_updated";

const PHONE_UPDATED =
    "auth.account.phone_updated";


// ========================================
// Event validation schemas
// ========================================

const eventSchema = z.object({

    accountId: z.string().min(1),

    name: z.string().trim().min(1).max(100),

    email: z.string().email(),

    phone: z.string().nullable().optional(),

    role: z.nativeEnum(Role),

    status: z.string()
});


const emailUpdatedSchema = z.object({

    accountId: z.string().min(1),

    role: z.literal(Role.USER),

    email: z.string().email(),

    updatedAt: z.string().datetime()
});


const phoneUpdatedSchema = z.object({

    accountId: z.string().min(1),

    role: z.literal(Role.USER),

    phone: z.string().regex(
        /^\+[1-9]\d{7,14}$/
    ),

    updatedAt: z.string().datetime()
});


// ========================================
// RabbitMQ connection state
// ========================================

let connection:
    Awaited<ReturnType<typeof amqp.connect>>
    | undefined;

let channel: amqp.Channel | undefined;

let stopping = false;


// ========================================
// Start RabbitMQ consumers
// ========================================

export async function startUserEventConsumer(): Promise<void> {

    stopping = false;

    connection = await amqp.connect(
        env.RABBITMQ_URL
    );


    connection.on("error", error => {

        console.error(
            "RabbitMQ connection error",
            error
        );
    });


    connection.on("close", () => {

        if (!stopping) {

            console.error(
                "RabbitMQ connection closed"
            );

            process.exit(1);
        }
    });


    const consumerChannel =
        await connection.createChannel();

    channel = consumerChannel;


    consumerChannel.on("error", error => {

        console.error(
            "RabbitMQ channel error",
            error
        );
    });


    consumerChannel.on("close", () => {

        if (!stopping) {

            console.error(
                "RabbitMQ channel closed"
            );

            process.exit(1);
        }
    });


    // Declare shared exchange

    await consumerChannel.assertExchange(
        env.RABBITMQ_EXCHANGE,
        "topic",
        {
            durable: true
        }
    );


    // Configure message prefetch

    await consumerChannel.prefetch(5);


    // Start account verification consumer

    await startAccountVerifiedConsumer(
        consumerChannel
    );


    // Start email and phone update consumer

    await startContactConsumer(
        consumerChannel
    );


    console.log(
        "User Service RabbitMQ consumers started successfully"
    );
}


// ========================================
// Account verification consumer
// ========================================

async function startAccountVerifiedConsumer(
    channel: amqp.Channel
): Promise<void> {


    // Create dead-letter queue

    await channel.assertQueue(
        FAILED_QUEUE,
        {
            durable: true
        }
    );


    // Create main queue

    await channel.assertQueue(
        QUEUE_NAME,
        {
            durable: true,

            arguments: {

                "x-dead-letter-exchange": "",

                "x-dead-letter-routing-key":
                    FAILED_QUEUE
            }
        }
    );


    // Bind queue to exchange

    await channel.bindQueue(
        QUEUE_NAME,
        env.RABBITMQ_EXCHANGE,
        ROUTING_KEY
    );


    // Resolve use case

    const createProfileUseCase =
        container.resolve(CreateProfileUseCase);


    // Consume account verification events

    await channel.consume(

        QUEUE_NAME,

        async message => {

            if (!message) return;

            try {

                const payload = JSON.parse(
                    message.content.toString()
                );


                const event =
                    eventSchema.parse(payload);


                // Ignore non-customer accounts

                if (
                    event.role !== Role.USER ||
                    event.status !== "ACTIVE"
                ) {

                    channel.ack(message);

                    return;
                }


                // Create customer profile

                await createProfileUseCase.execute({

                    accountId: event.accountId,

                    name: event.name,

                    email: event.email,

                    phone: event.phone
                });


                // Acknowledge successful processing

                channel.ack(message);


                console.log(
                    "Customer profile initialized successfully"
                );

            } catch (error) {

                console.error(
                    "Account verification event failed:",
                    error instanceof Error
                        ? error.name
                        : "UnknownError"
                );


                // Send failed message to dead-letter queue

                channel.nack(
                    message,
                    false,
                    false
                );
            }
        },

        {
            noAck: false
        }
    );


    console.log(
        "Account verification consumer started"
    );
}


// ========================================
// Email and phone update consumer
// ========================================

async function startContactConsumer(
    channel: amqp.Channel
): Promise<void> {


    // Create dead-letter queue

    await channel.assertQueue(
        CONTACT_FAILED_QUEUE,
        {
            durable: true
        }
    );


    // Create main contact update queue

    await channel.assertQueue(
        CONTACT_QUEUE,
        {
            durable: true,

            arguments: {

                "x-dead-letter-exchange": "",

                "x-dead-letter-routing-key":
                    CONTACT_FAILED_QUEUE
            }
        }
    );


    // Bind email update events

    await channel.bindQueue(
        CONTACT_QUEUE,
        env.RABBITMQ_EXCHANGE,
        EMAIL_UPDATED
    );


    // Bind phone update events

    await channel.bindQueue(
        CONTACT_QUEUE,
        env.RABBITMQ_EXCHANGE,
        PHONE_UPDATED
    );


    // Resolve use case

    const syncContactUseCase =
        container.resolve(SyncContactUseCase);


    // Consume contact update events

    await channel.consume(

        CONTACT_QUEUE,

        async message => {

            if (!message) return;


            const routingKey =
                message.fields.routingKey;


            console.log(
                "Received contact update event:",
                routingKey
            );


            try {

                const payload = JSON.parse(
                    message.content.toString()
                );


                // Handle email update

                if (routingKey === EMAIL_UPDATED) {

                    const event =
                        emailUpdatedSchema.parse(payload);


                    await syncContactUseCase.execute({

                        accountId: event.accountId,

                        type: "email",

                        value: event.email,

                        updatedAt: event.updatedAt
                    });

                }


                // Handle phone update

                else if (routingKey === PHONE_UPDATED) {

                    const event =
                        phoneUpdatedSchema.parse(payload);


                    await syncContactUseCase.execute({

                        accountId: event.accountId,

                        type: "phone",

                        value: event.phone,

                        updatedAt: event.updatedAt
                    });

                }


                // Unsupported event

                else {

                    throw new Error(
                        "Unsupported contact update event"
                    );
                }


                // Acknowledge successful processing

                channel.ack(message);


                console.log(
                    "Contact update event processed:",
                    routingKey
                );

            } catch (error) {

                console.error(
                    "Contact update event failed:",
                    routingKey,
                    error instanceof Error
                        ? error.name
                        : "UnknownError"
                );


                // Send failed message to dead-letter queue

                channel.nack(
                    message,
                    false,
                    false
                );
            }
        },

        {
            noAck: false
        }
    );


    console.log(
        "Contact update consumer started"
    );
}


// ========================================
// Graceful shutdown
// ========================================

export async function stopUserEventConsumer(): Promise<void> {

    stopping = true;

    try {

        await channel?.close();

    } finally {

        await connection?.close();

        channel = undefined;

        connection = undefined;
    }
}