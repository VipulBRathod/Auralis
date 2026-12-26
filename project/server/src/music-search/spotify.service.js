import { AppError } from "../utils/errors.js";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const SEARCH_URL = "https://api.spotify.com/v1/search";

export function createSpotifyService({
  clientId = process.env.SPOTIFY_CLIENT_ID,
  clientSecret = process.env.SPOTIFY_CLIENT_SECRET,
  fetchImpl = fetch,
  now = () => Date.now(),
} = {}) {
  let accessToken = null;
  let expiresAt = 0;

  return {
    search: (query, type, limit) => search(query, type, limit),
  };

  async function search(query, type, limit) {
    if (!clientId || !clientSecret) {
      throw new AppError(
        503,
        "SPOTIFY_NOT_CONFIGURED",
        "Spotify credentials are not configured",
      );
    }

    const token = await getAccessToken();
    const spotifyType = type === "genre" ? "playlist" : type;
    const params = new URLSearchParams({
      q: type === "genre" ? `genre:"${query}"` : query,
      type: spotifyType,
      limit: String(limit),
    });
    const response = await fetchImpl(`${SEARCH_URL}?${params}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new AppError(
        502,
        "SPOTIFY_API_ERROR",
        "Spotify search is temporarily unavailable",
      );
    }

    const data = await response.json();
    if (type === "artist") {
      return {
        artists: (data.artists?.items || []).map(mapArtist),
      };
    }
    if (type === "genre") {
      return {
        genres: (data.playlists?.items || []).map(mapGenre),
      };
    }

    return {
      tracks: (data.tracks?.items || []).map(mapTrack),
    };
  }

  async function getAccessToken() {
    if (accessToken && now() < expiresAt) {
      return accessToken;
    }

    const credentials = Buffer.from(
      `${clientId}:${clientSecret}`,
      "utf8",
    ).toString("base64");
    const response = await fetchImpl(TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      throw new AppError(
        502,
        "SPOTIFY_AUTH_FAILED",
        "Spotify authentication failed",
      );
    }

    const data = await response.json();
    if (!data.access_token) {
      throw new AppError(
        502,
        "SPOTIFY_AUTH_FAILED",
        "Spotify authentication returned no access token",
      );
    }

    accessToken = data.access_token;
    expiresAt = now() + (data.expires_in - 60) * 1000;
    return accessToken;
  }
}

function mapArtist(artist) {
  return {
    id: artist.id,
    name: artist.name,
    image:
      artist.images?.find((image) => image.width >= 300)?.url ||
      artist.images?.[0]?.url ||
      "",
    genres: artist.genres || [],
    popularity: artist.popularity || 0,
    spotifyUrl: artist.external_urls?.spotify || "",
  };
}

function mapTrack(track) {
  const albumImages = track.album?.images || [];
  return {
    id: track.id,
    title: track.name,
    artist: track.artists?.[0]?.name || "",
    artists: (track.artists || []).map((artist) => artist.name),
    album: track.album?.name || "",
    image:
      albumImages.find((image) => image.width >= 300)?.url ||
      albumImages[0]?.url ||
      "",
    previewUrl: track.preview_url || "",
    spotifyUrl: track.external_urls?.spotify || "",
  };
}

function mapGenre(playlist) {
  const images = playlist.images || [];
  return {
    id: playlist.id,
    name: playlist.name,
    image:
      images.find((image) => image.width >= 300)?.url || images[0]?.url || "",
    provider: "spotify",
  };
}
