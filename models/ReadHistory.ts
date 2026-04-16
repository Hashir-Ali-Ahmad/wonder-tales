import { Schema, model, models } from "mongoose";

const ReadHistorySchema = new Schema(
  {
    childId: {
      type: Schema.Types.ObjectId,
      ref: "Child",
      required: true,
    },
    bookId: {
      type: Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    currentPage: { type: Number, default: 1 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// One read-history entry per child per book.
ReadHistorySchema.index({ childId: 1, bookId: 1 }, { unique: true });

const ReadHistory = models.ReadHistory || model("ReadHistory", ReadHistorySchema);
export default ReadHistory;
