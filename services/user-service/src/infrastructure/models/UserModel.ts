import mongoose, { Schema } from "mongoose";

import { Gender } from "../../domain/enums/Gender";

const profileImageSchema = new Schema({

    url: {
        type: String,
        required: true
    },

    publicId: {
        type: String,
        required: true
    }

}, {
    _id: false
});

const userSchema = new Schema({

    accountId: {
        type: String,
        required: true,
        unique: true,
        immutable: true
    },

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        default: null
    },

    gender: {
        type: String,
        enum: Object.values(Gender),
        default: null
    },

    dateOfBirth: {
        type: Date,
        default: null
    },

    profileImage: {
        type: profileImageSchema,
        default: null
    },
    emailSyncedAt: {
    type: Date,
    default: null
},

phoneSyncedAt: {
    type: Date,
    default: null
},

}, {
    timestamps: true,
    versionKey: false
});

export const UserModel =
    mongoose.model("User", userSchema);