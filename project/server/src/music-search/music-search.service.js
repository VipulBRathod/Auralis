import { AppError } from "../utils/errors.js";

const SPOTIFY_FALLBACK_CODES = new Set([
  "SPOTIFY_NOT_CONFIGURED",
  "SPOTIFY_AUTH_FAILED",
  "SPOTIFY_API_ERROR",
]);

export function createMusicSearchService({
  spotifyService,
  deezerService,
  itunesService,
  audiusService,
}) {
  return {
    search: (query, type, limit) => search(query, type, limit),
    searchGenres: (names) => searchGenres(names),
  };

  async function search(query, type, limit) {
    try {
      return await spotifyService.search(query, type, limit);
    } catch (error) {
      if (error instanceof AppError && SPOTIFY_FALLBACK_CODES.has(error.code)) {
        if (type === "artist") {
          return deezerService.search(query, type, limit);
        }
        return searchTrackWithPublicStream(query, limit);
      }
      throw error;
    }

    async function searchTrackWithPublicStream(query, limit) {
      const [itunesResult, audiusResult] = await Promise.all([
        itunesService.search(query, "track", limit),
        audiusService.search(query, "track", limit),
      ]);

      const tracks = itunesResult.tracks.map((track) => {
        const normalizedTitle = normalize(track.title);
        const publicMatch = audiusResult.tracks.find((candidate) =>
          normalize(candidate.title).includes(normalizedTitle),
        );
        return {
          ...track,
          previewUrl: publicMatch?.previewUrl || track.previewUrl || "",
          streamProvider: publicMatch ? "audius" : "itunes",
        };
      });

      return { tracks };
    }
  }

  function normalize(value) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  async function searchGenres(names) {
    const results = await Promise.all(
      names.map(async (name) => {
        try {
          const result = await search(name, "genre", 1);
          const genre = result.genres?.[0];
          return {
            name,
            image: genre?.image || "",
            provider: genre?.provider || "",
            error: null,
          };
        } catch (error) {
          return {
            name,
            image: "",
            provider: "",
            error: {
              code: error?.code || "MUSIC_SEARCH_FAILED",
              message: error?.message || "Genre image search failed",
            },
          };
        }
      }),
    );

    return {
      genres: results,
      errors: results.filter((result) => result.error),
    };
  }
}
