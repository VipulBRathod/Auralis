import { AppError } from "../utils/errors.js";

const DEEZER_URL = "https://api.deezer.com";

export function createDeezerService({ fetchImpl = fetch } = {}) {
  return {
    search: (query, type, limit) => search(query, type, limit),
  };

  async function search(query, type, limit) {
    const endpoint = type === "artist" ? "search/artist" : "search";
    const params = new URLSearchParams({
      q: query,
      limit: String(limit),
    });
    const response = await fetchImpl(`${DEEZER_URL}/${endpoint}?${params}`);

    if (!response.ok) {
      throw new AppError(
        502,
        "DEEZER_API_ERROR",
        "Music search is temporarily unavailable",
      );
    }

    const data = await response.json();
    if (type === "artist") {
      return {
        artists: (data.data || [])
          .map(mapArtist)
          .sort(
            (first, second) =>
              relevanceScore(second.name, query) -
              relevanceScore(first.name, query),
          ),
      };
    }

    function relevanceScore(name, query) {
      const normalizedName = name.toLowerCase();
      const normalizedQuery = query.toLowerCase();
      if (normalizedName === normalizedQuery) {
        return 300;
      }
      if (normalizedName.startsWith(normalizedQuery)) {
        return 200;
      }
      if (normalizedName.includes(normalizedQuery)) {
        return 100;
      }
      return 0;
    }

    return {
      tracks: (data.data || []).map(mapTrack),
    };
  }
}

function mapArtist(artist) {
  return {
    id: String(artist.id),
    name: artist.name,
    image:
      artist.picture_xl ||
      artist.picture_big ||
      artist.picture_medium ||
      artist.picture ||
      "",
    genres: [],
    popularity: 0,
    spotifyUrl: artist.link || "",
  };
}

function mapTrack(track) {
  return {
    id: String(track.id),
    title: track.title,
    artist: track.artist?.name || "",
    artists: track.artist?.name ? [track.artist.name] : [],
    album: track.album?.title || "",
    image:
      track.album?.cover_xl ||
      track.album?.cover_big ||
      track.album?.cover_medium ||
      track.album?.cover ||
      "",
    previewUrl: track.preview || "",
    spotifyUrl: track.link || "",
  };
}
