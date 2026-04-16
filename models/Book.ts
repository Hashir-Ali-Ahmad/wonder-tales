import { Schema, model, models } from "mongoose";

const BookPageSchema = new Schema({
  pageNumber: { type: Number, required: true },
  text: { type: String, required: true },
  imgUrl: { type: String },
});

const BookSchema = new Schema(
  {
    title: { type: String, required: true },
    author: { type: String, default: "WonderTales" },
    language: {
      type: String,
      enum: ["english", "urdu"],
      default: "english",
    },
    ageGroup: {
      type: String,
      enum: ["3-5", "5-8"],
      default: "3-5",
    },
    topic: {
      type: String,
      enum: ["animals", "science", "adventure", "moral", "islamic", "nature"],
      default: "moral",
    },
    coverImgUrl: { type: String },
    pages: [BookPageSchema],
  },
  { timestamps: true }
);

const Book = models.Book || model("Book", BookSchema);
export default Book;
