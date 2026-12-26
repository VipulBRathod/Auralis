import { Router } from "express";
import { createRequireAuth } from "../middleware/auth.middleware.js";

export function createMusicProfileRouter(authService, musicProfileService) {
  const router = Router();
  const requireAuth = createRequireAuth(authService);

  router.get("/", requireAuth, async (request, response) => {
    const profile = await musicProfileService.getProfile(request.user.id);
    response.json({
      success: true,
      data: { musicProfile: profile },
    });
  });

  router.put("/", requireAuth, async (request, response) => {
    const profile = await musicProfileService.saveProfile(
      request.user.id,
      request.body,
    );
    response.json({
      success: true,
      data: { musicProfile: profile },
    });
  });

  return router;
}
