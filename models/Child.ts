import { Schema, model, models } from "mongoose";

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
      streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActiveDate: { type: String },  // "YYYY-MM-DD" for easy comparison
      },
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
        itemId: { type: String },  // e.g. "A", "ب", "5" — for XP deduplication
        score: { type: Number },
        accuracy: { type: Number },
        completedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Child = models.Child || model("Child", ChildSchema);

export default Child;
