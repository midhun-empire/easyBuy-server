import { Schema, model } from "mongoose";

const logoSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
    },

    publicId: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const addressSchema = new Schema(
  {
    addressLine: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    district: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    postalCode: {
      type: String,
      required: true,
    },

    country: {
      type: String,
      required: true,
      default: "India",
    },

    latitude: {
      type: Number,
      min: -90,
      max: 90,
      default: null,
    },

    longitude: {
      type: Number,
      min: -180,
      max: 180,
      default: null,
    },
  },
  {
    _id: false,
  },
);

const operatingHourSchema = new Schema(
  {
    day: {
      type: String,
      enum: [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ],
      required: true,
    },

    openTime: {
      type: String,
      required: true,
    },

    closeTime: {
      type: String,
      required: true,
    },

    isClosed: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  },
);

const vendorSchema = new Schema(
  {
    accountId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    storeName: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    description: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    businessEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    businessPhone: {
      type: String,
      default: null,
    },

    logo: {
      type: logoSchema,
      default: null,
    },

    address: {
      type: addressSchema,
      default: null,
    },

    operatingHours: {
      type: [operatingHourSchema],
      default: [],
    },

    isOpen: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

vendorSchema.index({
  storeName: 1,
});

vendorSchema.index({
  isOpen: 1,
});

export const VendorModel = model("Vendor", vendorSchema);
