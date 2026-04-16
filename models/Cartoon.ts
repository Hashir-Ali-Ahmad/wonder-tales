import { Schema, model, models } from "mongoose";

const CartoonSchema = new Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ["moral", "science", "nature", "islamic"],
      default: "moral",
    },
    videoUrl: { type: String, required: true },
    thumbnailUrl: { type: String },
    ageGroup: {
      type: String,
      enum: ["3-5", "5-8"],
      default: "3-5",
    },
    duration: { type: Number, default: 0 }, // seconds
    language: {
      type: String,
      enum: ["english", "urdu"],
      default: "english",
    },
  },
  { timestamps: true }
);

const Cartoon = models.Cartoon || model("Cartoon", CartoonSchema);
export default Cartoon;
