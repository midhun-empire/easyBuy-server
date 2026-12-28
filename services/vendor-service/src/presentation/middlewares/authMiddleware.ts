import type { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";

import { z } from "zod";

import { Role } from "@easybuy/common";

import { env } from "../../infrastructure/config/env";

import { AppError } from "../../domain/errors/AppError";

const payloadSchema = z.object({
  sub: z.string().min(1),

  role: z.nativeEnum(Role),

  sid: z.string().min(1),

  exp: z.number(),
});

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authorization = req.headers.authorization;

  const match = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    next(new AppError("Access token required", "ACCESS_TOKEN_REQUIRED", 401));

    return;
  }

  try {
    const payload = jwt.verify(
      match[1],

      env.JWT_PUBLIC_KEY,

      {
        algorithms: ["RS256"],

        issuer: env.JWT_ISSUER,

        audience: env.JWT_AUDIENCE,
      },
    );

    req.user = payloadSchema.parse(payload);

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError("Access token expired", "ACCESS_TOKEN_EXPIRED", 401));

      return;
    }

    next(new AppError("Invalid access token", "INVALID_ACCESS_TOKEN", 401));
  }
}

export function authorizeVendor(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (req.user?.role !== Role.VENDOR) {
    next(new AppError("Vendor access required", "FORBIDDEN", 403));

    return;
  }

  next();
}
