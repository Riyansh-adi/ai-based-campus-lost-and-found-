import mongoose from "mongoose";

const DEFAULT_DB_URI = "mongodb://127.0.0.1:27017/campus_lost_found";
const rawUri = process.env.MONGODB_URI?.trim();
let resolvedUri = rawUri && rawUri.length > 0 ? rawUri : DEFAULT_DB_URI;

if (!rawUri) {
  console.warn(
    `MONGODB_URI not set. Falling back to local instance at ${DEFAULT_DB_URI}.`
  );
}

if (!/^mongodb(\+srv)?:\/\//i.test(resolvedUri)) {
  console.warn(
    `Invalid MONGODB_URI "${resolvedUri}". It must start with mongodb:// or mongodb+srv:// – defaulting to ${DEFAULT_DB_URI}.`
  );
  resolvedUri = DEFAULT_DB_URI;
}

declare global {
  var mongooseConnection: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | null;
}

let cached = global.mongooseConnection;

if (!cached) {
  cached = global.mongooseConnection = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached?.conn) {
    return cached.conn;
  }

  if (!cached?.promise) {
    cached!.promise = mongoose
      .connect(resolvedUri, {
        dbName: process.env.MONGODB_DB ?? "campus_lost_found",
      })
      .catch((error) => {
        cached!.promise = null;
        const reason = error instanceof Error ? error.message : "Unknown error";
        throw new Error(`Database connection failed: ${reason}`);
      });
  }

  cached!.conn = await cached!.promise;
  return cached!.conn;
}
