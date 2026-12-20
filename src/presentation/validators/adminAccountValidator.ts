import { z } from "zod";

import { Role } from "@easybuy/common";

import {
    AccountStatus
} from "../../domain/enums/AccountStatus";


// Account ID validation

export const accountIdSchema = z.object({

    accountId: z.string()
        .regex(
            /^[a-fA-F0-9]{24}$/,
            "Invalid account ID"
        )

});


// Account list query validation

export const listAccountsSchema = z.object({

    role: z.enum([

        Role.VENDOR,

        Role.DELIVERY_AGENT

    ]),

    status: z.nativeEnum(AccountStatus)
        .optional(),

    search: z.string()
        .trim()
        .max(100)
        .optional(),

    page: z.coerce.number()
        .int()
        .min(1)
        .default(1),

    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(10)

});


// Reject account validation

export const rejectAccountSchema = z.object({

    reason: z.string()
        .trim()
        .min(5, "Provide a valid rejection reason")
        .max(500)

});