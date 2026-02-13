import mongoose, { Schema, model, models } from "mongoose";

const ChildSchema = new Schema(
  {
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      unique: true,
      required: true,
    },
    password: {
      type: String, // Hashed password
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
    },
    progress: {
      xp: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      badges: [String],
    },
    assignments: [
      {
        module: { type: String, required: true },
        title: { type: String },
        status: {
          type: String,
          enum: ["pending", "completed"],
          default: "pending",
        },
        assignedAt: { type: Date, default: Date.now },
      },
    ],
    learningHistory: [
      {
        module: { type: String },
        score: { type: Number },
        accuracy: { type: Number },
        completedAt: { type: Date, default: Date.now },
      },
    ],
    storyHistory: [
      {
        storyId: { type: Schema.Types.ObjectId, ref: "Story" },
        title: { type: String },
        content: { type: String },
        imgUrl: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

const Child = models.Child || model("Child", ChildSchema);

export default Child;
