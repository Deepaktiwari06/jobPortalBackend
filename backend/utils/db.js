import mongoose from "mongoose";

const connectDB = async () => {
  try {

    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI is not set. Set the MONGO_URI environment variable.");
      process.exit(1);
    }

    const conn = await mongoose.connect(mongoUri, {
      autoIndex: process.env.NODE_ENV !== "production",
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);

  } catch (error) {

    console.error("MongoDB connection failed:", error && error.message ? error.message : error);
    console.error(error && error.stack ? error.stack : "no stack available");

    if (error && (error.code === "ENOTFOUND" || (error.message && error.message.includes("querySrv ENOTFOUND")))) {
      console.error("DNS SRV lookup failed for the provided MongoDB host.\n- If you're using an Atlas +srv URI (mongodb+srv://...), ensure the host is correct and DNS resolution is available in your environment.\n- Verify the MONGO_URI environment variable and network/DNS settings.");
    }

    process.exit(1);
  }
};

export default connectDB;
