import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createMusicProfileService } from "../src/music-profile/music-profile.service.js";

function createMemoryMusicProfileModel() {
  const profiles = [];
  let nextId = 1;

  return {
    async findOne(query) {
      return profiles.find(
        (profile) => String(profile.userId) === String(query.userId),
      );
    },

    async create(details) {
      const profile = {
        _id: String(nextId++),
        ...details,
        async save() {
          return this;
        },
      };
      profiles.push(profile);
      return profile;
    },
  };
}

function createTestApp() {
  const authService = {
    async getUserFromSession(token) {
      return token === "valid-session"
        ? { id: "user-1", username: "listener" }
        : null;
    },
  };
  const musicProfileService = createMusicProfileService({
    MusicProfileModel: createMemoryMusicProfileModel(),
  });
  return createApp({ authService, musicProfileService });
}

const validCookie = "Cookie: auralis_session=valid-session";

test("music profile returns an incomplete default for a new user", async () => {
  const app = createTestApp();
  const response = await request(app)
    .get("/api/music-profile")
    .set("Cookie", validCookie.replace("Cookie: ", ""));

  assert.equal(response.status, 200);
  assert.deepEqual(response.body.data.musicProfile, {
    favoriteArtists: [],
    favoriteSongs: [],
    genres: [],
    languages: [],
    completionState: "incomplete",
    completedAt: null,
  });
});

test("music profile saves preferences and reports completion", async () => {
  const app = createTestApp();
  const response = await request(app)
    .put("/api/music-profile")
    .set("Cookie", validCookie.replace("Cookie: ", ""))
    .send({
      favoriteArtists: ["Arctic Monkeys", "Tame Impala"],
      favoriteSongs: [
        { title: "505", artist: "Arctic Monkeys" },
        { title: "The Less I Know The Better", artist: "Tame Impala" },
      ],
      genres: ["Indie Rock", "Neo-Soul", "Shoegaze"],
      languages: ["English", "Hindi"],
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.musicProfile.completionState, "complete");
  assert.ok(response.body.data.musicProfile.completedAt);
  assert.deepEqual(response.body.data.musicProfile.favoriteArtists, [
    "Arctic Monkeys",
    "Tame Impala",
  ]);

  const loaded = await request(app)
    .get("/api/music-profile")
    .set("Cookie", validCookie.replace("Cookie: ", ""));
  assert.equal(loaded.body.data.musicProfile.completionState, "complete");
  assert.deepEqual(loaded.body.data.musicProfile.favoriteSongs, [
    { title: "505", artist: "Arctic Monkeys" },
    {
      title: "The Less I Know The Better",
      artist: "Tame Impala",
    },
  ]);
});

test("music profile rejects duplicate and invalid preferences", async () => {
  const app = createTestApp();
  const duplicate = await request(app)
    .put("/api/music-profile")
    .set("Cookie", validCookie.replace("Cookie: ", ""))
    .send({
      favoriteArtists: ["Arctic Monkeys", "arctic monkeys"],
    });

  assert.equal(duplicate.status, 400);
  assert.equal(duplicate.body.error.code, "VALIDATION_ERROR");

  const invalid = await request(app)
    .put("/api/music-profile")
    .set("Cookie", validCookie.replace("Cookie: ", ""))
    .send({
      favoriteSongs: [{ title: "505" }],
    });

  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");
});

test("music profile requires authentication", async () => {
  const app = createTestApp();
  const response = await request(app).get("/api/music-profile");

  assert.equal(response.status, 401);
  assert.equal(response.body.error.code, "AUTHENTICATION_REQUIRED");
});
