import mongoose from "mongoose";

const buildMongoUri = () => {
  if (process.env.MONGO_URI) return process.env.MONGO_URI;

  const user = process.env.MONGO_USER;
  const pass = process.env.MONGO_PASS;
  const host = process.env.MONGO_HOST; // e.g. cluster0.xfvricu.mongodb.net
  const db = process.env.MONGO_DB || "";

  if (user && pass && host) {
    const u = encodeURIComponent(user);
    const p = encodeURIComponent(pass);
    const dbPath = db ? `/${db}` : "";
    return `mongodb+srv://${u}:${p}@${host}${dbPath}?retryWrites=true&w=majority`;
  }

  return null;
};

const connectDB = async () => {
  try {
    const mongoUri = buildMongoUri();
    if (!mongoUri) {
      console.error("MONGO_URI is not set. Set the MONGO_URI or MONGO_USER/MONGO_PASS/MONGO_HOST environment variables.");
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

    if (error && (error.message && (error.message.toLowerCase().includes("bad auth") || error.message.toLowerCase().includes("authentication failed") || error.message.toLowerCase().includes("auth failed")))) {
      console.error("Authentication failed:\n- Verify the username and password in your MONGO_URI or MONGO_USER/MONGO_PASS env vars.\n- If your password contains special characters, ensure they are URL-encoded (or set MONGO_USER and MONGO_PASS raw values; db.js will encode them).\n- Confirm the Atlas database user exists and has the correct roles, and the cluster is reachable.\n- Try connecting with MongoDB Compass or the mongo shell to validate credentials.");
    }

    process.exit(1);
  }
};

export default connectDB;
