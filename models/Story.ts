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
    audioUrl: {
      type: String,
    },
    imgUrl: {
      type: String,
    },
  },
  { timestamps: true },
);

const Story = models.Story || model("Story", StorySchema);

export default Story;
