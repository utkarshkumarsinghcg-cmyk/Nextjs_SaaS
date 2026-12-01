import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return;
  }

  if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB is connected successfully");
  } catch (error) {
    console.error("MongoDB Connection error: ", error);
    throw error;
  }
}

export default connectDB;
