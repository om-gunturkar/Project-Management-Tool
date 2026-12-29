import mongoose from "mongoose";

let connecting = null;

// Reuses one connection, and tries again on the next call if connecting failed
export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  connecting ??= mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 }).then(
    () => console.log("DB Connected"),
    (error) => {
      connecting = null;
      console.error("DB Connection Error:", error);
      throw error;
    }
  );
  await connecting;
};
