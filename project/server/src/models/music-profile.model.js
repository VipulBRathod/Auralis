import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    artist: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
  },
  { _id: false },
);

const musicProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    favoriteArtists: {
      type: [String],
      default: [],
    },
    favoriteSongs: {
      type: [songSchema],
      default: [],
    },
    genres: {
      type: [String],
      default: [],
    },
    languages: {
      type: [String],
      default: [],
    },
    completionState: {
      type: String,
      enum: ["incomplete", "complete"],
      default: "incomplete",
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const MusicProfileModel =
  mongoose.models.MusicProfile ||
  mongoose.model("MusicProfile", musicProfileSchema);
