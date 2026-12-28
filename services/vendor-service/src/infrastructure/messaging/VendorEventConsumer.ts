import amqp from "amqplib";

import type { Channel } from "amqplib";

import { container } from "tsyringe";

import { z } from "zod";

import { Role } from "@easybuy/common";

import { env } from "../config/env";

import { CreateVendorProfileUseCase } from "../../application/use-cases/CreateVendorProfileUseCase";

const QUEUE = "easybuy.vendor.account-verified";

const FAILED_QUEUE = `${QUEUE}.failed`;

const accountVerifiedSchema = z.object({
  accountId: z.string().min(1),

  name: z.string().min(1),

  email: z.string().email(),

  phone: z.string().nullable().optional(),

  role: z.nativeEnum(Role),

  status: z.string(),
});

let connection: Awaited<ReturnType<typeof amqp.connect>> | null = null;

let channel: Channel | null = null;

let stopping = false;

export async function startVendorEventConsumer(): Promise<void> {
  stopping = false;

  connection = await amqp.connect(env.RABBITMQ_URL);

  connection.on("error", (error) => {
    console.error("Vendor RabbitMQ connection error", error.message);
  });

  connection.on("close", () => {
    if (!stopping) {
      console.error("Vendor RabbitMQ connection closed");

      // Exit so the process supervisor can restart
      // the service and reconnect.
      process.exit(1);
    }
  });

  channel = await connection.createChannel();

  const consumerChannel = channel;

  consumerChannel.on("error", (error) => {
    console.error("Vendor RabbitMQ channel error", error.message);
  });

  consumerChannel.on("close", () => {
    if (!stopping) {
      process.exit(1);
    }
  });

  await consumerChannel.assertExchange(
    env.RABBITMQ_EXCHANGE,

    "topic",

    {
      durable: true,
    },
  );

  await consumerChannel.assertQueue(FAILED_QUEUE, {
    durable: true,
  });

  await consumerChannel.assertQueue(QUEUE, {
    durable: true,

    arguments: {
      "x-dead-letter-exchange": "",

      "x-dead-letter-routing-key": FAILED_QUEUE,
    },
  });

  await consumerChannel.bindQueue(
    QUEUE,

    env.RABBITMQ_EXCHANGE,

    "auth.account.verified",
  );

  await consumerChannel.prefetch(5);

  const createVendorProfileUseCase = container.resolve(
    CreateVendorProfileUseCase,
  );

  await consumerChannel.consume(
    QUEUE,

    async (message) => {
      if (!message) return;

      try {
        const payload = JSON.parse(message.content.toString());

        const event = accountVerifiedSchema.parse(payload);

        if (
          event.role !== Role.VENDOR ||
          !["PENDING_APPROVAL", "ACTIVE"].includes(event.status)
        ) {
          consumerChannel.ack(message);

          return;
        }

        await createVendorProfileUseCase.execute({
          accountId: event.accountId,

          name: event.name,

          email: event.email,

          phone: event.phone,
        });

        consumerChannel.ack(message);

        console.log("Vendor profile synchronized:", event.accountId);
      } catch (error) {
        console.error(
          "Vendor event processing failed",
          error instanceof Error ? error.name : "Unknown error",
        );

        consumerChannel.nack(message, false, false);
      }
    },

    {
      noAck: false,
    },
  );

  console.log("Vendor RabbitMQ consumer started");
}

export async function stopVendorEventConsumer(): Promise<void> {
  stopping = true;

  if (channel) {
    await channel.close().catch(console.error);

    channel = null;
  }

  if (connection) {
    await connection.close().catch(console.error);

    connection = null;
  }
}
