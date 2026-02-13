import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    email: {
      type: String,
      unique: true,
      required: true,
    },
    name: {
      type: String,
    },
    image: {
      type: String,
    },
    role: {
      type: String,
      enum: ["parent", "admin"],
      default: "parent",
    },
    googleId: {
      type: String,
    },
  },
  { timestamps: true },
);

const User = models.User || model("User", UserSchema);

export default User;
