import { validationError } from "../utils/errors.js";

const MAX_ENTRIES = 20;
const MAX_NAME_LENGTH = 80;

export function validateMusicProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Music profile details are required");
  }

  assertAllowedFields(input, [
    "favoriteArtists",
    "favoriteSongs",
    "genres",
    "languages",
  ]);

  const updates = {};
  if (Object.hasOwn(input, "favoriteArtists")) {
    updates.favoriteArtists = validateStringList(
      input.favoriteArtists,
      "favoriteArtists",
    );
  }
  if (Object.hasOwn(input, "favoriteSongs")) {
    updates.favoriteSongs = validateSongs(input.favoriteSongs);
  }
  if (Object.hasOwn(input, "genres")) {
    updates.genres = validateStringList(input.genres, "genres");
  }
  if (Object.hasOwn(input, "languages")) {
    updates.languages = validateStringList(input.languages, "languages");
  }

  if (Object.keys(updates).length === 0) {
    throw validationError("At least one music preference is required");
  }
  return updates;
}

function validateStringList(value, fieldName) {
  if (!Array.isArray(value)) {
    throw validationError(`${fieldName} must be an array`);
  }
  if (value.length > MAX_ENTRIES) {
    throw validationError(`${fieldName} can contain at most 20 entries`);
  }

  const normalized = [];
  const seen = new Set();
  for (const entry of value) {
    if (
      typeof entry !== "string" ||
      entry.trim().length < 1 ||
      entry.trim().length > MAX_NAME_LENGTH
    ) {
      throw validationError(
        `${fieldName} entries must be between 1 and 80 characters`,
      );
    }

    const name = entry.trim();
    const key = name.toLowerCase();
    if (seen.has(key)) {
      throw validationError(`${fieldName} contains duplicate entries`);
    }
    seen.add(key);
    normalized.push(name);
  }
  return normalized;
}

function validateSongs(value) {
  if (!Array.isArray(value)) {
    throw validationError("favoriteSongs must be an array");
  }
  if (value.length > MAX_ENTRIES) {
    throw validationError("favoriteSongs can contain at most 20 entries");
  }

  const normalized = [];
  const seen = new Set();
  for (const entry of value) {
    if (
      !entry ||
      typeof entry !== "object" ||
      Array.isArray(entry) ||
      typeof entry.title !== "string" ||
      typeof entry.artist !== "string"
    ) {
      throw validationError("Each favorite song requires a title and artist");
    }

    const title = entry.title.trim();
    const artist = entry.artist.trim();
    if (
      title.length < 1 ||
      title.length > MAX_NAME_LENGTH ||
      artist.length < 1 ||
      artist.length > MAX_NAME_LENGTH
    ) {
      throw validationError(
        "Song titles and artists must be between 1 and 80 characters",
      );
    }

    const key = `${title.toLowerCase()}::${artist.toLowerCase()}`;
    if (seen.has(key)) {
      throw validationError("favoriteSongs contains duplicate entries");
    }
    seen.add(key);
    normalized.push({ title, artist });
  }
  return normalized;
}

function assertAllowedFields(input, allowedFields) {
  const unknownFields = Object.keys(input).filter(
    (field) => !allowedFields.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field: ${unknownFields[0]}`);
  }
}
