import { z } from "zod";

export const updateVendorProfileSchema = z
  .object({
    ownerName: z.string().trim().min(3).max(100).optional(),

    storeName: z.string().trim().min(2).max(150).optional(),

    description: z.string().trim().max(1000).optional(),

    businessEmail: z.string().trim().email().optional(),

    businessPhone: z
      .string()
      .regex(/^\+[1-9]\d{7,14}$/)
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,

    {
      message: "At least one field is required",
    },
  );

export const storeAddressSchema = z
  .object({
    addressLine: z.string().trim().min(5).max(250),

    city: z.string().trim().min(2).max(100),

    district: z.string().trim().min(2).max(100),

    state: z.string().trim().min(2).max(100),

    postalCode: z.string().regex(/^[1-9]\d{5}$/),

    country: z.literal("India").default("India"),

    latitude: z.number().min(-90).max(90).nullable().default(null),

    longitude: z.number().min(-180).max(180).nullable().default(null),
  })
  .strict()
  .refine(
    (data) => (data.latitude === null) === (data.longitude === null),

    {
      message: "Provide both latitude and longitude",
    },
  );

const operatingHourSchema = z
  .object({
    day: z.enum([
      "MONDAY",
      "TUESDAY",
      "WEDNESDAY",
      "THURSDAY",
      "FRIDAY",
      "SATURDAY",
      "SUNDAY",
    ]),

    openTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),

    closeTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),

    isClosed: z.boolean(),
  })
  .strict()
  .refine(
    (data) => data.isClosed || data.openTime < data.closeTime,

    {
      message: "Closing time must be after opening time",
    },
  );

export const updateOperatingHoursSchema = z
  .object({
    operatingHours: z
      .array(operatingHourSchema)
      .length(7)
      .refine(
        (hours) => new Set(hours.map((hour) => hour.day)).size === 7,

        {
          message: "Provide one entry for each day",
        },
      ),
  })
  .strict();

export const updateStoreStatusSchema = z
  .object({
    isOpen: z.boolean(),
  })
  .strict();
