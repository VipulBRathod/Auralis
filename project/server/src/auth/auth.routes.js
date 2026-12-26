import { Router } from "express";
import {
  createClearedSessionCookie,
  createSessionCookie,
  parseCookies,
  SESSION_COOKIE_NAME,
} from "../utils/cookies.js";

export function createAuthRouter(authService) {
  const router = Router();

  router.post("/register", async (request, response) => {
    const result = await authService.register(request.body);
    response.setHeader(
      "Set-Cookie",
      createSessionCookie(result.token, 7 * 24 * 60 * 60),
    );
    response.status(201).json({
      success: true,
      data: { user: result.user },
    });
  });

  router.post("/login", async (request, response) => {
    const result = await authService.login(request.body);
    response.setHeader(
      "Set-Cookie",
      createSessionCookie(result.token, 7 * 24 * 60 * 60),
    );
    response.json({
      success: true,
      data: { user: result.user },
    });
  });

  router.post("/logout", async (request, response) => {
    const cookies = parseCookies(request.headers.cookie);
    await authService.logout(cookies[SESSION_COOKIE_NAME]);
    response.setHeader("Set-Cookie", createClearedSessionCookie());
    response.json({ success: true });
  });

  return router;
}
