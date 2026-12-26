import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { createAuthRouter } from "./auth/auth.routes.js";
import { createAuthService } from "./auth/auth.service.js";
import { createMusicProfileRouter } from "./music-profile/music-profile.routes.js";
import { createMusicProfileService } from "./music-profile/music-profile.service.js";
import { createMusicSearchRouter } from "./music-search/music-search.routes.js";
import { createAudiusService } from "./music-search/audius.service.js";
import { createDeezerService } from "./music-search/deezer.service.js";
import { createItunesService } from "./music-search/itunes.service.js";
import { createMusicSearchService } from "./music-search/music-search.service.js";
import { createSpotifyService } from "./music-search/spotify.service.js";
import { MusicProfileModel } from "./models/music-profile.model.js";
import { SessionModel } from "./models/session.model.js";
import { UserModel } from "./models/user.model.js";
import { createUsersRouter } from "./users/users.routes.js";
import { PROFILE_PHOTO_DIRECTORY } from "./users/profile-photo.service.js";
import { AppError } from "./utils/errors.js";

export function createApp({
  isDatabaseReady = () => mongoose.connection.readyState === 1,
  authService = createAuthService({ UserModel, SessionModel }),
  musicProfileService = createMusicProfileService({ MusicProfileModel }),
  spotifyService = createSpotifyService(),
  deezerService = createDeezerService(),
  itunesService = createItunesService(),
  audiusService = createAudiusService(),
  musicSearchService = createMusicSearchService({
    spotifyService,
    deezerService,
    itunesService,
    audiusService,
  }),
  profilePhotoService,
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));
  app.use("/uploads", express.static(PROFILE_PHOTO_DIRECTORY));

  app.get("/api/health", (_request, response) => {
    const databaseReady = isDatabaseReady();
    response.status(databaseReady ? 200 : 503).json({
      status: databaseReady ? "ok" : "unavailable",
      database: databaseReady ? "connected" : "disconnected",
    });
  });

  app.use("/api/auth", createAuthRouter(authService));
  app.use("/api/users", createUsersRouter(authService, profilePhotoService));
  app.use(
    "/api/music-profile",
    createMusicProfileRouter(authService, musicProfileService),
  );
  app.use(
    "/api/music",
    createMusicSearchRouter(authService, musicSearchService),
  );

  app.use((_request, response) => {
    response.status(404).json({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route not found",
      },
    });
  });

  app.use((error, _request, response, next) => {
    void next;
    if (error instanceof AppError) {
      response.status(error.status).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      });
      return;
    }

    console.error("Unhandled API error", error);
    response.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred",
      },
    });
  });

  return app;
}
