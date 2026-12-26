import { validationError } from "../utils/errors.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,24}$/;

export function validateRegistration(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Registration details are required");
  }

  const allowed = ["email", "username", "password", "displayName"];
  assertAllowedFields(input, allowed);

  const email = validateEmail(input.email);
  const username = validateUsername(input.username);
  const password = validatePassword(input.password);
  const displayName = validateDisplayName(input.displayName || username);

  return { email, username, password, displayName };
}

export function validateLogin(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Login details are required");
  }

  assertAllowedFields(input, ["email", "password"]);
  return {
    email: validateEmail(input.email),
    password: validatePassword(input.password),
  };
}

export function validateProfileUpdate(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw validationError("Profile details are required");
  }

  assertAllowedFields(input, [
    "username",
    "displayName",
    "bio",
    "profilePhoto",
    "privacy",
  ]);

  const updates = {};
  if (Object.hasOwn(input, "username")) {
    updates.username = validateUsername(input.username);
  }
  if (Object.hasOwn(input, "displayName")) {
    updates.displayName = validateDisplayName(input.displayName);
  }
  if (Object.hasOwn(input, "bio")) {
    updates.bio = validateBio(input.bio);
  }
  if (Object.hasOwn(input, "profilePhoto")) {
    updates.profilePhoto = validateProfilePhoto(input.profilePhoto);
  }
  if (Object.hasOwn(input, "privacy")) {
    updates.privacy = validatePrivacy(input.privacy);
  }

  if (Object.keys(updates).length === 0) {
    throw validationError("At least one profile field is required");
  }
  return updates;
}

function validateEmail(value) {
  if (typeof value !== "string" || !EMAIL_PATTERN.test(value.trim())) {
    throw validationError("A valid email is required");
  }
  return value.trim().toLowerCase();
}

function validateUsername(value) {
  if (typeof value !== "string" || !USERNAME_PATTERN.test(value.trim())) {
    throw validationError(
      "Username must be 3–24 characters and contain only letters, numbers or underscores",
    );
  }
  return value.trim().toLowerCase();
}

function validatePassword(value) {
  if (typeof value !== "string" || value.length < 8 || value.length > 72) {
    throw validationError("Password must be between 8 and 72 characters");
  }
  return value;
}

function validateDisplayName(value) {
  if (
    typeof value !== "string" ||
    value.trim().length < 1 ||
    value.trim().length > 50
  ) {
    throw validationError("Display name must be between 1 and 50 characters");
  }
  return value.trim();
}

function validateBio(value) {
  if (typeof value !== "string" || value.trim().length > 160) {
    throw validationError("Bio must be 160 characters or fewer");
  }
  return value.trim();
}

function validateProfilePhoto(value) {
  if (typeof value !== "string" || value.trim().length > 2048) {
    throw validationError("Profile photo must be a valid URL");
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Unsupported protocol");
    }
  } catch {
    throw validationError("Profile photo must be a valid URL");
  }
  return trimmed;
}

function validatePrivacy(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw validationError("Privacy settings are required");
  }
  assertAllowedFields(value, ["discoveryEnabled"]);
  if (typeof value.discoveryEnabled !== "boolean") {
    throw validationError("discoveryEnabled must be a boolean");
  }
  return { discoveryEnabled: value.discoveryEnabled };
}

function assertAllowedFields(input, allowedFields) {
  const unknownFields = Object.keys(input).filter(
    (field) => !allowedFields.includes(field),
  );
  if (unknownFields.length > 0) {
    throw validationError(`Unknown field: ${unknownFields[0]}`);
  }
}
