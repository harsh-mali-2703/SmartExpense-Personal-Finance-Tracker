import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String, // will store Cloudinary image URL
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite during hot reload in Next.js
export default mongoose.models.User || mongoose.model("User", UserSchema);