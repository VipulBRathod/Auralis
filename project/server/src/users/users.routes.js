import { Router } from "express";
import multer from "multer";
import { createRequireAuth } from "../middleware/auth.middleware.js";
import {
  createProfilePhotoService,
  PROFILE_PHOTO_DIRECTORY,
} from "./profile-photo.service.js";
import { validationError } from "../utils/errors.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(_request, file, callback) {
    if (file.mimetype !== "image/jpeg") {
      callback(validationError("Only JPEG images are supported"));
      return;
    }
    callback(null, true);
  },
});

export function createUsersRouter(
  authService,
  profilePhotoService = createProfilePhotoService(),
) {
  const router = Router();
  const requireAuth = createRequireAuth(authService);

  router.get("/me", requireAuth, (request, response) => {
    response.json({
      success: true,
      data: { user: request.user },
    });
  });

  router.put("/me", requireAuth, async (request, response) => {
    const user = await authService.updateProfile(request.user.id, request.body);
    response.json({
      success: true,
      data: { user },
    });
  });

  router.post(
    "/me/photo",
    requireAuth,
    (request, response, next) => {
      upload.single("photo")(request, response, (error) => {
        if (error?.code === "LIMIT_FILE_SIZE") {
          next(validationError("Profile photo must be 5 MB or smaller"));
          return;
        }
        next(error);
      });
    },
    async (request, response) => {
      if (!request.file) {
        throw validationError("A profile photo is required");
      }

      const previousPhoto = request.user.profilePhoto;
      const profilePhoto = await profilePhotoService.savePhoto(request.file);

      try {
        const user = await authService.updateProfilePhoto(
          request.user.id,
          profilePhoto,
        );
        await profilePhotoService.removePhoto(previousPhoto);
        response.status(201).json({
          success: true,
          data: { user },
        });
      } catch (error) {
        await profilePhotoService.removePhoto(profilePhoto);
        throw error;
      }
    },
  );

  return router;
}

export { PROFILE_PHOTO_DIRECTORY };
