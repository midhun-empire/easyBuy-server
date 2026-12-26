import { z } from "zod";

import { AccountStatus } from "../../domain/enums/AccountStatus";

export const customerIdSchema = z.object({
  accountId: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid account ID"),
});

export const listCustomersSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z.nativeEnum(AccountStatus).optional(),
});

export const blockCustomerSchema = z
  .object({
    reason: z
      .string()
      .trim()
      .min(5, "Reason must contain at least 5 characters")
      .max(500),
  })
  .strict();
