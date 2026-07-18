import mongoose from "mongoose";
import { logger } from "./logger";
import { validateEnv } from "./env";
import "./models";

// Perform quick validation on env load
validateEnv();

const MONGODB_URI = process.env.MONGODB_URI;

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface GlobalMongoose {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseGlobal: GlobalMongoose | undefined;
}

let cached = globalThis.mongooseGlobal as GlobalMongoose;

if (!cached) {
  cached = globalThis.mongooseGlobal = { conn: null, promise: null } as GlobalMongoose;
}

export async function connectToDatabase() {
  if (!MONGODB_URI) {
    logger.error("Database connection failed: MONGODB_URI environment variable is missing.");
    throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
  }

  if (cached.conn) {
    logger.info("Reusing cached MongoDB connection pool.");
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      minPoolSize: 2,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    logger.info("Initializing new MongoDB connection pool...");
    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((m) => {
      logger.info("MongoDB database connected successfully.");
      return m;
    }).catch((err) => {
      logger.error("MongoDB initial connection error:", err);
      throw err;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    logger.error("Failed to resolve Mongoose connection:", e);
    throw e;
  }

  return cached.conn;
}

