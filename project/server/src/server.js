import dotenv from "dotenv";
import mongoose from "mongoose";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
dotenv.config({ path: resolve(projectRoot, ".env") });

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const app = createApp();
const server = app.listen(port, () => {
  console.log(`Auralis API listening on http://127.0.0.1:${port}`);
});

if (!process.env.MONGODB_URI) {
  console.error(
    "MONGODB_URI is not configured; the health endpoint will report unavailable.",
  );
} else {
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 })
    .then(() => console.log("Connected to MongoDB."))
    .catch((error) => {
      console.error(`MongoDB connection failed: ${error.message}`);
    });
}

function shutdown() {
  server.close(() => {
    mongoose.disconnect().finally(() => process.exit(0));
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
