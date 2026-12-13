import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";

const readyApp = createApp({ isDatabaseReady: () => true });
const unavailableApp = createApp({ isDatabaseReady: () => false });

test("health endpoint reports readiness when the database is connected", async () => {
  const response = await request(readyApp).get("/api/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    status: "ok",
    database: "connected",
  });
});

test("health endpoint reports unavailable when the database is disconnected", async () => {
  const response = await request(unavailableApp).get("/api/health");

  assert.equal(response.status, 503);
  assert.deepEqual(response.body, {
    status: "unavailable",
    database: "disconnected",
  });
});

test("unknown routes return a consistent not-found response", async () => {
  const response = await request(readyApp).get("/api/unknown");

  assert.equal(response.status, 404);
  assert.equal(response.body.error.code, "NOT_FOUND");
});
