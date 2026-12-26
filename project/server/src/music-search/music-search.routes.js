import { Router } from "express";
import { createRequireAuth } from "../middleware/auth.middleware.js";
import { validationError } from "../utils/errors.js";

export function createMusicSearchRouter(authService, musicSearchService) {
  const router = Router();
  const requireAuth = createRequireAuth(authService);

  router.get("/search", requireAuth, async (request, response) => {
    const query = String(request.query.q || "").trim();
    const type = String(request.query.type || "").trim();
    const limit = Number(request.query.limit || 20);

    if (query.length < 2) {
      throw validationError("Search query must be at least 2 characters");
    }
    if (!["artist", "track", "genre"].includes(type)) {
      throw validationError("Search type must be artist, track or genre");
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw validationError("Search limit must be between 1 and 50");
    }

    const results = await musicSearchService.search(query, type, limit);
    response.json({
      success: true,
      data: results,
    });
  });

  router.post("/genres", requireAuth, async (request, response) => {
    const names = request.body?.names;
    if (!Array.isArray(names)) {
      throw validationError("Genre names must be an array");
    }
    if (names.length < 1 || names.length > 20) {
      throw validationError("Choose between 1 and 20 genre names");
    }
    if (
      names.some(
        (name) =>
          typeof name !== "string" ||
          name.trim().length < 2 ||
          name.trim().length > 80,
      )
    ) {
      throw validationError(
        "Each genre name must be between 2 and 80 characters",
      );
    }

    const results = await musicSearchService.searchGenres(
      names.map((name) => name.trim()),
    );
    response.json({
      success: true,
      data: results,
    });
  });

  return router;
}
