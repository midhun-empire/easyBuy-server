import { z } from "zod";

export const customerIdSchema = z.object({
  accountId: z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid account ID"),
});

export const listCustomersSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z
    .enum([
      "ACTIVE",
      "BLOCKED",
      "PENDING_VERIFICATION",
      "PENDING_APPROVAL",
      "REJECTED",
      "DEACTIVATED",
    ])
    .optional(),
});

export const blockCustomerSchema = z
  .object({
    reason: z.string().trim().min(5).max(500),
  })
  .strict();
