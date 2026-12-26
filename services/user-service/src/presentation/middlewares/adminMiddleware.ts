import type { Request, Response, NextFunction } from "express";

import { Role } from "@easybuy/common";

import { AppError } from "../../domain/errors/AppError";

export function adminMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    next(new AppError("Authentication required", "UNAUTHORIZED", 401));

    return;
  }

  if (req.user.role !== Role.ADMIN) {
    next(new AppError("Admin access required", "FORBIDDEN", 403));

    return;
  }

  next();
}
