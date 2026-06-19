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
    // Set once, when the parent finishes the /welcome wizard. The
    // welcome page checks this on every visit and redirects away to
    // /parent/dashboard if it's already set — guarantees the wizard
    // is a true first-run experience, even if the parent later deletes
    // all their kids and re-adds them.
    onboardedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const User = models.User || model("User", UserSchema);

export default User;
