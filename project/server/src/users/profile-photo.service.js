import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validationError } from "../utils/errors.js";

const serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const PROFILE_PHOTO_DIRECTORY = resolve(serverRoot, "uploads");

export function createProfilePhotoService({
  uploadDirectory = PROFILE_PHOTO_DIRECTORY,
} = {}) {
  return {
    savePhoto: (file) => savePhoto(file),
    removePhoto: (url) => removePhoto(url),
  };

  async function savePhoto(file) {
    if (!file || file.mimetype !== "image/jpeg") {
      throw validationError("Only JPEG images are supported");
    }

    if (
      file.buffer.length < 3 ||
      file.buffer[0] !== 0xff ||
      file.buffer[1] !== 0xd8 ||
      file.buffer[2] !== 0xff
    ) {
      throw validationError("The selected file is not a valid JPEG image");
    }

    await mkdir(uploadDirectory, { recursive: true });
    const filename = `${randomUUID()}.jpg`;
    await writeFile(resolve(uploadDirectory, filename), file.buffer);
    return `/uploads/${filename}`;
  }

  async function removePhoto(url) {
    if (!url?.startsWith("/uploads/")) {
      return;
    }

    const filename = url.slice("/uploads/".length);
    if (!/^[a-f0-9-]+\.jpg$/i.test(filename)) {
      return;
    }

    try {
      await unlink(resolve(uploadDirectory, filename));
    } catch (error) {
      if (error?.code !== "ENOENT") {
        throw error;
      }
    }
  }
}
