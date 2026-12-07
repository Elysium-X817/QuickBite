import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

// Cache the connection on the global object so Next.js hot reloads reuse it
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Connect to MongoDB Atlas and return the active Mongoose connection
export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable.");
  }

  // Return the cached connection if it is already open
  if (cached.conn) {
    return cached.conn;
  }

  // Create a single connection promise if one is not already running
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    // Clear the failed promise so future requests can retry connecting
    cached.promise = null;
    console.error("MongoDB connection error:", error);
    throw error;
  }
}
