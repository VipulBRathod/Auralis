import { createHash, randomBytes } from "node:crypto";
import {
  conflictError,
  invalidCredentialsError,
  validationError,
} from "../utils/errors.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  validateLogin,
  validateProfileUpdate,
  validateRegistration,
} from "./validation.js";

const DEFAULT_SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function createAuthService({
  UserModel,
  SessionModel,
  now = () => new Date(),
  sessionDurationMs = DEFAULT_SESSION_DURATION_MS,
}) {
  return {
    register: (input) => register(input),
    login: (input) => login(input),
    logout: (token) => logout(token),
    getUserFromSession: (token) => getUserFromSession(token),
    updateProfile: (userId, input) => updateProfile(userId, input),
    updateProfilePhoto: (userId, profilePhoto) =>
      updateProfilePhoto(userId, profilePhoto),
  };

  async function register(input) {
    const details = validateRegistration(input);
    const passwordHash = await hashPassword(details.password);

    try {
      const user = await UserModel.create({
        email: details.email,
        username: details.username,
        passwordHash,
        displayName: details.displayName,
      });
      const session = await createSession(user);
      return { user: serializeUser(user), token: session.token };
    } catch (error) {
      throw mapDuplicateError(error);
    }
  }

  async function login(input) {
    const details = validateLogin(input);
    const user = await UserModel.findOne({
      email: details.email,
    }).select("+passwordHash");

    const passwordMatches =
      user && (await verifyPassword(details.password, user.passwordHash));
    if (!passwordMatches) {
      throw invalidCredentialsError();
    }

    const session = await createSession(user);
    return { user: serializeUser(user), token: session.token };
  }

  async function logout(token) {
    if (!token) {
      return;
    }
    await SessionModel.deleteOne({ tokenHash: hashToken(token) });
  }

  async function getUserFromSession(token) {
    if (!token) {
      return null;
    }

    const session = await SessionModel.findOne({
      tokenHash: hashToken(token),
      expiresAt: { $gt: now() },
    });
    if (!session) {
      return null;
    }

    const user = await UserModel.findById(session.userId);
    return user ? serializeUser(user) : null;
  }

  async function updateProfile(userId, input) {
    const updates = validateProfileUpdate(input);
    const user = await UserModel.findById(userId);
    if (!user) {
      throw validationError("User profile not found");
    }

    if (updates.username) {
      const existing = await UserModel.findOne({
        username: updates.username,
      });
      if (existing && String(existing._id || existing.id) !== String(userId)) {
        throw conflictError("USERNAME_EXISTS", "Username is already in use");
      }
    }

    Object.assign(user, updates);
    try {
      await user.save();
    } catch (error) {
      throw mapDuplicateError(error);
    }
    return serializeUser(user);
  }

  async function updateProfilePhoto(userId, profilePhoto) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw validationError("User profile not found");
    }

    user.profilePhoto = profilePhoto;
    await user.save();
    return serializeUser(user);
  }

  async function createSession(user) {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(now().getTime() + sessionDurationMs);
    await SessionModel.create({
      tokenHash: hashToken(token),
      userId: user._id || user.id,
      expiresAt,
    });
    return { token };
  }
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function serializeUser(user) {
  return {
    id: String(user._id || user.id),
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    bio: user.bio || "",
    profilePhoto: user.profilePhoto || "",
    privacy: {
      discoveryEnabled: user.privacy?.discoveryEnabled !== false,
    },
  };
}

function mapDuplicateError(error) {
  if (error?.code !== 11000) {
    throw error;
  }

  const field = Object.keys(error.keyPattern || {})[0];
  if (field === "email") {
    return conflictError("EMAIL_EXISTS", "Email is already registered");
  }
  if (field === "username") {
    return conflictError("USERNAME_EXISTS", "Username is already in use");
  }
  return conflictError("DUPLICATE_VALUE", "A unique value already exists");
}
