import amqp from "amqplib";

import type { ConfirmChannel } from "amqplib";

import { injectable } from "tsyringe";

import type {
    IEventPublisher
} from "../../application/services/IEventPublisher";

import { env } from "../config/env";

@injectable()
export class RabbitMQPublisher implements IEventPublisher {

    private connection:
        Awaited<ReturnType<typeof amqp.connect>> | null = null;

    private channel: ConfirmChannel | null = null;

    async connect(): Promise<void> {

        this.connection = await amqp.connect(
            env.RABBITMQ_URL
        );

        this.connection.on("error", (error) => {

            console.error("RabbitMQ connection error", error);

        });

        this.connection.on("close", () => {

            this.channel = null;

            console.log("RabbitMQ connection closed");

        });

        this.channel =
            await this.connection.createConfirmChannel();

        this.channel.on("error", console.error);

        this.channel.on("close", () => {

            this.channel = null;

        });

        await this.channel.assertExchange(
            env.RABBITMQ_EXCHANGE,
            "topic",
            {
                durable: true
            }
        );

        console.log("RabbitMQ connected successfully");
    }

    async publish(
        routingKey: string,
        payload: Record<string, unknown>
    ): Promise<void> {

        const channel = this.channel;

        if (!channel) {

            throw new Error(
                "RabbitMQ channel is not initialized"
            );

        }

        await new Promise<void>((resolve, reject) => {

            channel.publish(

                env.RABBITMQ_EXCHANGE,

                routingKey,

                Buffer.from(JSON.stringify(payload)),

                {
                    persistent: true,
                    contentType: "application/json",
                    timestamp: Math.floor(Date.now() / 1000)
                },

                (error) => {

                    if (error) {

                        reject(error);

                        return;
                    }

                    resolve();
                }
            );
        });

        console.log(`Event published: ${routingKey}`);
    }

    async disconnect(): Promise<void> {

        try {

            await this.channel?.close();

        } finally {

            await this.connection?.close();

            this.channel = null;

            this.connection = null;
        }
    }
}