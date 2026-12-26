import { validationError } from "../utils/errors.js";
import { validateMusicProfile } from "./music-profile.validation.js";

const EMPTY_PROFILE = {
  favoriteArtists: [],
  favoriteSongs: [],
  genres: [],
  languages: [],
  completionState: "incomplete",
  completedAt: null,
};

export function createMusicProfileService({ MusicProfileModel }) {
  return {
    getProfile: (userId) => getProfile(userId),
    saveProfile: (userId, input) => saveProfile(userId, input),
  };

  async function getProfile(userId) {
    const profile = await MusicProfileModel.findOne({ userId });
    return profile ? deriveCompletion(profile) : { ...EMPTY_PROFILE };
  }

  async function saveProfile(userId, input) {
    const updates = validateMusicProfile(input);
    const existing = await MusicProfileModel.findOne({ userId });
    const merged = {
      ...EMPTY_PROFILE,
      ...(existing ? serializeProfile(existing) : {}),
      ...updates,
    };

    const complete = isComplete(merged);
    const completionState = complete ? "complete" : "incomplete";
    const completedAt =
      complete && (existing?.completedAt || merged.completedAt)
        ? existing?.completedAt || merged.completedAt
        : complete
          ? new Date()
          : null;

    let profile;
    if (existing) {
      Object.assign(existing, {
        ...updates,
        completionState,
        completedAt,
      });
      profile = await existing.save();
    } else {
      profile = await MusicProfileModel.create({
        userId,
        ...updates,
        completionState,
        completedAt,
      });
    }

    return deriveCompletion(profile);
  }
}

function serializeProfile(profile) {
  if (!profile) {
    throw validationError("Music profile not found");
  }

  return {
    id: String(profile._id || profile.id || ""),
    favoriteArtists: [...(profile.favoriteArtists || [])],
    favoriteSongs: (profile.favoriteSongs || []).map((song) => ({
      title: song.title,
      artist: song.artist,
    })),
    genres: [...(profile.genres || [])],
    languages: [...(profile.languages || [])],
    completionState: profile.completionState || "incomplete",
    completedAt: profile.completedAt
      ? new Date(profile.completedAt).toISOString()
      : null,
  };
}

function deriveCompletion(profile) {
  const serialized = serializeProfile(profile);
  const complete = isComplete(serialized);
  return {
    ...serialized,
    completionState: complete ? "complete" : "incomplete",
    completedAt: complete ? serialized.completedAt : null,
  };
}

function isComplete(profile) {
  return (
    profile.genres.length >= 3 &&
    profile.favoriteArtists.length >= 2 &&
    profile.favoriteSongs.length >= 2 &&
    profile.languages.length >= 2
  );
}
