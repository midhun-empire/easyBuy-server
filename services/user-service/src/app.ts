import express from "express";

import cors from "cors";

import helmet from "helmet";

import "./di/container";

import { env } from "./infrastructure/config/env";

import { createUserRoutes } from "./presentation/routes/userRoutes";

import { errorMiddleware } from "./presentation/middlewares/errorMiddleware";

import { createAdminCustomerRoutes } from "./presentation/routes/adminCustomerRoutes";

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

    service: "user-service",

    status: "running",

    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1/users/admin", createAdminCustomerRoutes());

app.use("/api/v1/users", createUserRoutes());

app.use((_req, res) => {
  res.status(404).json({
    success: false,

    message: "Route not found",

    code: "ROUTE_NOT_FOUND",
  });
});

app.use(errorMiddleware);

export default app;
