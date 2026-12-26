import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createAuthService } from "../src/auth/auth.service.js";

function createMemoryModels() {
  const users = [];
  const sessions = [];
  let nextUserId = 1;

  class MemoryQuery {
    constructor(executor) {
      this.executor = executor;
    }

    select() {
      return this.executor();
    }

    then(resolve, reject) {
      return this.executor().then(resolve, reject);
    }
  }

  const UserModel = {
    async create(details) {
      if (
        users.some(
          (user) =>
            user.email === details.email || user.username === details.username,
        )
      ) {
        const error = new Error("Duplicate");
        error.code = 11000;
        error.keyPattern = users.some((user) => user.email === details.email)
          ? { email: 1 }
          : { username: 1 };
        throw error;
      }

      const user = {
        _id: String(nextUserId++),
        ...details,
        privacy: { discoveryEnabled: true },
        bio: "",
        profilePhoto: "",
        async save() {
          return this;
        },
      };
      users.push(user);
      return user;
    },

    findOne(query) {
      return new MemoryQuery(async () =>
        users.find((user) => {
          if (query.email) {
            return user.email === query.email;
          }
          if (query.username) {
            return user.username === query.username;
          }
          return false;
        }),
      );
    },

    async findById(id) {
      return users.find((user) => user._id === String(id));
    },
  };

  const SessionModel = {
    async create(details) {
      sessions.push({ ...details });
      return details;
    },

    async findOne(query) {
      return sessions.find(
        (session) =>
          session.tokenHash === query.tokenHash &&
          session.expiresAt > query.expiresAt.$gt,
      );
    },

    async deleteOne(query) {
      const index = sessions.findIndex(
        (session) => session.tokenHash === query.tokenHash,
      );
      if (index >= 0) {
        sessions.splice(index, 1);
      }
    },
  };

  return {
    authService: createAuthService({
      UserModel,
      SessionModel,
      now: () => new Date("2026-01-01T00:00:00.000Z"),
      sessionDurationMs: 60_000,
    }),
  };
}

function sessionCookie(response) {
  return response.headers["set-cookie"][0].split(";")[0];
}

test("registration creates a profile and establishes a protected session", async () => {
  const { authService } = createMemoryModels();
  const app = createApp({ authService });

  const registration = await request(app).post("/api/auth/register").send({
    email: "listener@example.com",
    username: "listener",
    password: "password123",
    displayName: "Listener",
  });

  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.username, "listener");
  assert.equal(registration.body.data.user.privacy.discoveryEnabled, true);
  assert.ok(sessionCookie(registration).startsWith("auralis_session="));

  const profile = await request(app)
    .get("/api/users/me")
    .set("Cookie", sessionCookie(registration));

  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.user.email, "listener@example.com");
});

test("login accepts valid credentials and rejects invalid credentials safely", async () => {
  const { authService } = createMemoryModels();
  const app = createApp({ authService });

  await request(app).post("/api/auth/register").send({
    email: "listener@example.com",
    username: "listener",
    password: "password123",
  });

  const invalid = await request(app).post("/api/auth/login").send({
    email: "listener@example.com",
    password: "wrong-password",
  });
  assert.equal(invalid.status, 401);
  assert.equal(invalid.body.error.code, "INVALID_CREDENTIALS");

  const valid = await request(app).post("/api/auth/login").send({
    email: "listener@example.com",
    password: "password123",
  });
  assert.equal(valid.status, 200);
  assert.ok(sessionCookie(valid).startsWith("auralis_session="));
});

test("profile updates preserve uniqueness and discovery preferences", async () => {
  const { authService } = createMemoryModels();
  const app = createApp({ authService });

  const first = await request(app).post("/api/auth/register").send({
    email: "first@example.com",
    username: "first",
    password: "password123",
  });
  await request(app).post("/api/auth/register").send({
    email: "second@example.com",
    username: "second",
    password: "password123",
  });

  const update = await request(app)
    .put("/api/users/me")
    .set("Cookie", sessionCookie(first))
    .send({
      displayName: "First Listener",
      bio: "Music makes the day better.",
      privacy: { discoveryEnabled: false },
    });

  assert.equal(update.status, 200);
  assert.equal(update.body.data.user.displayName, "First Listener");
  assert.equal(update.body.data.user.privacy.discoveryEnabled, false);

  const duplicate = await request(app)
    .put("/api/users/me")
    .set("Cookie", sessionCookie(first))
    .send({ username: "second" });

  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, "USERNAME_EXISTS");
});

test("protected routes reject missing sessions and logout clears access", async () => {
  const { authService } = createMemoryModels();
  const app = createApp({ authService });

  const missing = await request(app).get("/api/users/me");
  assert.equal(missing.status, 401);
  assert.equal(missing.body.error.code, "AUTHENTICATION_REQUIRED");

  const registration = await request(app).post("/api/auth/register").send({
    email: "listener@example.com",
    username: "listener",
    password: "password123",
  });
  const cookie = sessionCookie(registration);

  const logout = await request(app)
    .post("/api/auth/logout")
    .set("Cookie", cookie);
  assert.equal(logout.status, 200);
  assert.ok(logout.headers["set-cookie"][0].includes("Max-Age=0"));

  const afterLogout = await request(app)
    .get("/api/users/me")
    .set("Cookie", cookie);
  assert.equal(afterLogout.status, 401);
});

test("authenticated users can upload a cropped profile photo", async () => {
  const { authService } = createMemoryModels();
  const profilePhotoService = {
    async savePhoto() {
      return "/uploads/test-profile-photo.jpg";
    },
    async removePhoto() {},
  };
  const app = createApp({ authService, profilePhotoService });

  const registration = await request(app).post("/api/auth/register").send({
    email: "photo@example.com",
    username: "photouser",
    password: "password123",
  });
  const cookie = sessionCookie(registration);

  const upload = await request(app)
    .post("/api/users/me/photo")
    .set("Cookie", cookie)
    .attach(
      "photo",
      Buffer.from([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x01]),
      "profile-photo.jpg",
    );

  assert.equal(upload.status, 201);
  assert.equal(
    upload.body.data.user.profilePhoto,
    "/uploads/test-profile-photo.jpg",
  );

  const profile = await request(app).get("/api/users/me").set("Cookie", cookie);
  assert.equal(
    profile.body.data.user.profilePhoto,
    "/uploads/test-profile-photo.jpg",
  );
});
