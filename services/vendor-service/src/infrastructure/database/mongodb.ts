import mongoose from "mongoose";

import { env } from "../config/env";

export async function connectMongoDB(): Promise<void> {
  await mongoose.connect(env.MONGO_URI);

  console.log("Vendor MongoDB connected");
}

export async function disconnectMongoDB(): Promise<void> {
  await mongoose.disconnect();
}
