import { AppError } from "../utils/errors.js";

const AUDIUS_URL = "https://api.audius.co";

export function createAudiusService({ fetchImpl = fetch } = {}) {
  return {
    search: (query, type, limit) => search(query, type, limit),
  };

  async function search(query, type, limit) {
    if (type !== "track") {
      throw new AppError(
        400,
        "AUDIUS_UNSUPPORTED_TYPE",
        "Audius fallback supports track search only",
      );
    }

    const params = new URLSearchParams({
      query,
      app_name: "Auralis",
      limit: String(limit),
    });
    const response = await fetchImpl(
      `${AUDIUS_URL}/v1/tracks/search?${params}`,
    );

    if (!response.ok) {
      throw new AppError(
        502,
        "AUDIUS_API_ERROR",
        "Public music stream search is unavailable",
      );
    }

    const data = await response.json();
    return {
      tracks: (data.data || []).map(mapTrack),
    };
  }
}

function mapTrack(track) {
  const artwork = track.artwork || {};
  return {
    id: String(track.id),
    title: track.title,
    artist: track.user?.name || "",
    artists: track.user?.name ? [track.user.name] : [],
    album: track.genre || "",
    image:
      artwork["480x480"] || artwork["1000x1000"] || artwork["150x150"] || "",
    previewUrl: track.stream?.url || "",
    spotifyUrl: track.permalink ? `https://audius.co${track.permalink}` : "",
  };
}
