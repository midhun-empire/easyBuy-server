import mongoose from "mongoose";

import { env } from "../config/env";

export async function connectMongoDB(): Promise<void> {

    try {

        await mongoose.connect(env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000
        });

        console.log("MongoDB connected successfully");

    } catch (error) {

        console.error("MongoDB connection failed");

        throw error;
    }
}

export async function disconnectMongoDB(): Promise<void> {

    await mongoose.disconnect();

    console.log("MongoDB disconnected");
}