import { z } from "zod";

import { Gender } from "../../domain/enums/Gender";

export const updateProfileSchema = z.object({

    name: z.string()
        .trim()
        .min(3, "Name must contain at least 3 characters")
        .max(100)
        .optional(),

    gender: z.nativeEnum(Gender)
        .nullable()
        .optional(),

    dateOfBirth: z.iso.date()
        .refine(
            value =>
                value <= new Date().toISOString().slice(0, 10),

            "Date of birth cannot be in the future"
        )
        .nullable()
        .optional()

}).strict().refine(

    data => Object.keys(data).length > 0,

    "At least one field must be provided"
);