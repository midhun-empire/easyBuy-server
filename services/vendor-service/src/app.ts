import express from "express";

import cors from "cors";

import helmet from "helmet";

import "./di/container";

import { env } from "./infrastructure/config/env";

import { createVendorRoutes } from "./presentation/routes/vendorRoutes";

import { errorMiddleware } from "./presentation/middlewares/errorMiddleware";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN,

    credentials: true,
  }),
);

app.use(
  express.json({
    limit: "100kb",
  }),
);

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,

    service: "vendor-service",

    status: "UP",

    uptime: process.uptime(),

    timestamp: new Date().toISOString(),
  });
});

app.use(
  "/api/v1/vendors",

  createVendorRoutes(),
);

app.use((_req, res) => {
  res.status(404).json({
    success: false,

    message: "Endpoint not found",

    code: "NOT_FOUND",
  });
});

app.use(errorMiddleware);

export default app;
