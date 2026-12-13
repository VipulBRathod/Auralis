import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";

export function createApp({
  isDatabaseReady = () => mongoose.connection.readyState === 1,
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_request, response) => {
    const databaseReady = isDatabaseReady();
    response.status(databaseReady ? 200 : 503).json({
      status: databaseReady ? "ok" : "unavailable",
      database: databaseReady ? "connected" : "disconnected",
    });
  });

  app.use((_request, response) => {
    response.status(404).json({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route not found",
      },
    });
  });

  return app;
}
