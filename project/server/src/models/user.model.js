import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    profilePhoto: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },
    privacy: {
      discoveryEnabled: {
        type: Boolean,
        default: true,
      },
    },
  },
  { timestamps: true },
);

export const UserModel =
  mongoose.models.User || mongoose.model("User", userSchema);
