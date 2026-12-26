import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createSpotifyService } from "../src/music-search/spotify.service.js";
import { createMusicSearchService } from "../src/music-search/music-search.service.js";
import { createItunesService } from "../src/music-search/itunes.service.js";
import { createAudiusService } from "../src/music-search/audius.service.js";
import { AppError } from "../src/utils/errors.js";

function createAuthService() {
  return {
    async getUserFromSession(token) {
      return token === "valid-session"
        ? { id: "user-1", username: "listener" }
        : null;
    },
  };
}

test("Spotify search maps real artist images and track metadata", async () => {
  let calls = 0;
  const fetchImpl = async (url, options) => {
    calls += 1;
    if (url === "https://accounts.spotify.com/api/token") {
      assert.equal(options.method, "POST");
      return {
        ok: true,
        async json() {
          return {
            access_token: "test-token",
            expires_in: 3600,
          };
        },
      };
    }

    assert.match(url, /api\.spotify\.com\/v1\/search/);
    assert.equal(options.headers.Authorization, "Bearer test-token");
    return {
      ok: true,
      async json() {
        return {
          artists: {
            items: [
              {
                id: "artist-1",
                name: "Arctic Monkeys",
                images: [
                  {
                    url: "https://example.com/artist.jpg",
                    width: 640,
                  },
                ],
                genres: ["indie rock"],
                popularity: 92,
                external_urls: {
                  spotify: "https://open.spotify.com/artist/artist-1",
                },
              },
            ],
          },
        };
      },
    };
  };

  const spotifyService = createSpotifyService({
    clientId: "client-id",
    clientSecret: "client-secret",
    fetchImpl,
    now: () => 1000,
  });
  const app = createApp({
    authService: createAuthService(),
    spotifyService,
  });

  const response = await request(app)
    .get("/api/music/search?q=Arctic%20Monkeys&type=artist&limit=10")
    .set("Cookie", "auralis_session=valid-session");

  assert.equal(response.status, 200);
  assert.equal(response.body.data.artists[0].name, "Arctic Monkeys");
  assert.equal(
    response.body.data.artists[0].image,
    "https://example.com/artist.jpg",
  );
  assert.equal(calls, 2);
});

test("Spotify search reports an explicit configuration error", async () => {
  const spotifyService = createSpotifyService({
    clientId: "",
    clientSecret: "",
  });

  await assert.rejects(
    spotifyService.search("505", "track", 20),
    (error) => error.code === "SPOTIFY_NOT_CONFIGURED",
  );
});

test("music search falls back to Deezer when Spotify is unavailable", async () => {
  const spotifyService = {
    async search() {
      throw new AppError(502, "SPOTIFY_API_ERROR", "Spotify unavailable");
    },
  };
  const deezerService = {
    async search() {
      return {
        artists: [{ id: "deezer-1", name: "Arctic Monkeys" }],
      };
    },
  };
  const itunesService = {
    async search() {
      return {
        tracks: [{ id: "itunes-1", title: "505" }],
      };
    },
  };
  const audiusService = {
    async search() {
      return {
        tracks: [
          {
            id: "audius-1",
            title: "505 Remix",
            artist: "MACHAKI",
            previewUrl: "https://example.com/audius-stream",
          },
        ],
      };
    },
  };

  const musicSearchService = createMusicSearchService({
    spotifyService,
    deezerService,
    itunesService,
    audiusService,
  });
  const app = createApp({
    authService: createAuthService(),
    musicSearchService,
  });

  const response = await request(app)
    .get("/api/music/search?q=Arctic%20Monkeys&type=artist")
    .set("Cookie", "auralis_session=valid-session");

  assert.equal(response.status, 200);
  assert.equal(response.body.data.artists[0].name, "Arctic Monkeys");

  const trackResponse = await request(app)
    .get("/api/music/search?q=505&type=track")
    .set("Cookie", "auralis_session=valid-session");

  assert.equal(trackResponse.status, 200);
  assert.equal(trackResponse.body.data.tracks[0].title, "505");
  assert.equal(
    trackResponse.body.data.tracks[0].previewUrl,
    "https://example.com/audius-stream",
  );
});

test("iTunes fallback maps real track metadata and previews", async () => {
  const itunesService = createItunesService({
    async fetchImpl() {
      return {
        ok: true,
        async json() {
          return {
            results: [
              {
                trackId: 251127052,
                trackName: "505",
                artistName: "Arctic Monkeys",
                collectionName: "Favourite Worst Nightmare",
                artworkUrl100: "https://example.com/artwork/100x100bb.jpg",
                previewUrl: "https://example.com/preview.m4a",
                trackViewUrl: "https://example.com/track",
              },
            ],
          };
        },
      };
    },
  });

  test("Audius fallback maps public stream URLs", async () => {
    const audiusService = createAudiusService({
      async fetchImpl() {
        return {
          ok: true,
          async json() {
            return {
              data: [
                {
                  id: "audius-1",
                  title: "Arctic Monkeys - 505 Remix",
                  user: { name: "MACHAKI" },
                  genre: "Electronic",
                  artwork: {
                    "480x480": "https://example.com/audius.jpg",
                  },
                  stream: {
                    url: "https://example.com/audius-stream",
                  },
                  permalink: "/machaki/505-remix",
                },
              ],
            };
          },
        };
      },
    });

    const result = await audiusService.search("505 Arctic Monkeys", "track", 3);

    assert.equal(result.tracks[0].title, "Arctic Monkeys - 505 Remix");
    assert.equal(
      result.tracks[0].previewUrl,
      "https://example.com/audius-stream",
    );
  });

  const result = await itunesService.search("505 Arctic Monkeys", "track", 3);

  assert.equal(result.tracks[0].title, "505");
  assert.equal(result.tracks[0].artist, "Arctic Monkeys");
  assert.equal(
    result.tracks[0].image,
    "https://example.com/artwork/600x600bb.jpg",
  );
  assert.equal(result.tracks[0].previewUrl, "https://example.com/preview.m4a");
});

test("genre image endpoint returns provider artwork", async () => {
  const musicSearchService = {
    async searchGenres(names) {
      return {
        genres: names.map((name) => ({
          name,
          image: `https://example.com/${name}.jpg`,
          provider: "apple",
          error: null,
        })),
        errors: [],
      };
    },
  };
  const app = createApp({
    authService: createAuthService(),
    musicSearchService,
  });

  const response = await request(app)
    .post("/api/music/genres")
    .set("Cookie", "auralis_session=valid-session")
    .send({ names: ["Pop", "Hip-Hop"] });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.genres[0].provider, "apple");
  assert.equal(
    response.body.data.genres[0].image,
    "https://example.com/Pop.jpg",
  );
});
