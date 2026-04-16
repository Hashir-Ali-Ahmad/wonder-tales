import { Schema, model, models } from "mongoose";

const WatchHistorySchema = new Schema(
  {
    childId: {
      type: Schema.Types.ObjectId,
      ref: "Child",
      required: true,
    },
    cartoonId: {
      type: Schema.Types.ObjectId,
      ref: "Cartoon",
      required: true,
    },
    watchedAt: { type: Date, default: Date.now },
    completedPercent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

WatchHistorySchema.index({ childId: 1, cartoonId: 1 }, { unique: true });

const WatchHistory = models.WatchHistory || model("WatchHistory", WatchHistorySchema);
export default WatchHistory;
