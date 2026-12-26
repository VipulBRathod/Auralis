import { AppError } from "../utils/errors.js";

const ITUNES_URL = "https://itunes.apple.com/search";

export function createItunesService({ fetchImpl = fetch } = {}) {
  return {
    search: (query, type, limit) => search(query, type, limit),
  };

  async function search(query, type, limit) {
    if (!["track", "genre"].includes(type)) {
      throw new AppError(
        400,
        "ITUNES_UNSUPPORTED_TYPE",
        "iTunes fallback supports track and genre search only",
      );
    }

    const params = new URLSearchParams({
      term: type === "genre" ? `${query} music` : query,
      entity: "song",
      limit: String(limit),
      country: "IN",
    });
    const response = await fetchImpl(`${ITUNES_URL}?${params}`);

    if (!response.ok) {
      throw new AppError(
        502,
        "ITUNES_API_ERROR",
        "Music search is temporarily unavailable",
      );
    }

    const data = await response.json();
    if (type === "genre") {
      const firstTrack = (data.results || []).map(mapTrack)[0];
      return {
        genres: [
          {
            name: query,
            image: firstTrack?.image || "",
            provider: "apple",
          },
        ],
      };
    }

    return {
      tracks: (data.results || [])
        .map(mapTrack)
        .sort(
          (first, second) =>
            trackRelevanceScore(second, query) -
            trackRelevanceScore(first, query),
        ),
    };
  }

  function trackRelevanceScore(track, query) {
    const normalizedQuery = query.toLowerCase();
    const combined = `${track.title} ${track.artist}`.toLowerCase();
    if (combined === normalizedQuery) {
      return 300;
    }
    if (combined.startsWith(normalizedQuery)) {
      return 200;
    }
    if (combined.includes(normalizedQuery)) {
      return 100;
    }
    return 0;
  }
}

function mapTrack(track) {
  const artwork =
    track.artworkUrl100 || track.artworkUrl60 || track.artworkUrl30 || "";
  return {
    id: String(track.trackId),
    title: track.trackName,
    artist: track.artistName,
    artists: track.artistName ? [track.artistName] : [],
    album: track.collectionName || "",
    image: artwork.replace(/100x100bb/, "600x600bb"),
    previewUrl: track.previewUrl || "",
    spotifyUrl: track.trackViewUrl || "",
  };
}
