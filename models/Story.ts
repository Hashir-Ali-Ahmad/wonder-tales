import mongoose, { Schema, model, models } from "mongoose";

const StorySchema = new Schema(
  {
    childId: {
      type: Schema.Types.ObjectId,
      ref: "Child",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    moral: {
      type: String,
    },
    theme: {
      type: String,
    },
    character: {
      type: String,
    },
    level: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
    },
    language: {
      type: String,
      enum: ["english", "urdu"],
      default: "english",
    },
    // TODO(Phase 4): populated once audio pre-generation ships
    audioUrl: {
      type: String,
    },
    // TODO(Phase 4): populated by Pollinations.AI cover image generation
    imgUrl: {
      type: String,
    },
  },
  { timestamps: true },
);

const Story = models.Story || model("Story", StorySchema);

export default Story;
