import amqp from "amqplib";

import type { ChannelModel,ConfirmChannel} from "amqplib";

import { randomUUID } from "node:crypto";

import { injectable } from "tsyringe";

import type { IEventPublisher } from "../../application/services/IEventPublisher";

import { env } from "../config/env";

@injectable()
export class RabbitMQPublisher
    implements IEventPublisher {

    private connection: ChannelModel | null = null;

    private channel: ConfirmChannel | null = null;

    async connect(): Promise<void> {

        if (this.channel) {
            return;
        }

        const connection = await amqp.connect(
            env.RABBITMQ_URL
        );

        this.connection = connection;

        connection.on("error", (error) => {

            console.error(
                "RabbitMQ connection error:",
                error.message
            );
        });

        connection.on("close", () => {

            this.connection = null;

            this.channel = null;

            console.warn("RabbitMQ connection closed");
        });

        try {

            const channel =
                await connection.createConfirmChannel();

            channel.on("error", (error) => {

                console.error(
                    "RabbitMQ channel error:",
                    error.message
                );
            });

            channel.on("close", () => {

                if (this.channel === channel) {

                    this.channel = null;
                }
            });

            await channel.assertExchange(
                env.RABBITMQ_EXCHANGE,

                "topic",

                {
                    durable: true
                }
            );

            this.channel = channel;

            console.log(
                "RabbitMQ connected successfully"
            );

        } catch (error) {

            await connection.close().catch(() => {});

            throw error;
        }
    }

    async publish<T extends object>(
        eventName: string,

        payload: T
    ): Promise<void> {

        const channel = this.channel;

        if (!channel) {

            throw new Error(
                "RabbitMQ publisher is not connected"
            );
        }

        const event = {

            eventId: randomUUID(),

            eventName,

            version: 1,

            source: "auth-service",

            occurredAt: new Date().toISOString(),

            data: payload
        };

        const message = Buffer.from(
            JSON.stringify(event)
        );

        await new Promise<void>(
            (resolve, reject) => {

                channel.publish(

                    env.RABBITMQ_EXCHANGE,

                    eventName,

                    message,

                    {
                        persistent: true,

                        contentType: "application/json",

                        messageId: event.eventId,

                        type: eventName,

                        timestamp: Math.floor(
                            Date.now() / 1000
                        )
                    },

                    (error) => {

                        if (error) {

                            reject(error);

                        } else {

                            resolve();
                        }
                    }
                );
            }
        );

        console.log(
            `Event published: ${eventName}`
        );
    }

    async disconnect(): Promise<void> {

        const channel = this.channel;

        const connection = this.connection;

        this.channel = null;

        this.connection = null;

        try {

            if (channel) {

                await channel.close();
            }

        } finally {

            if (connection) {

                await connection.close();
            }
        }

        console.log("RabbitMQ disconnected");
    }
}