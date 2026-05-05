import { Schema, model, models } from "mongoose";

/**
 * Per-day per-child screen-time log.
 * One document per (childId, date) pair — upserted as the child's
 * SessionLimiter component pings the server with cumulative stats.
 *
 * `date` is stored as a "YYYY-MM-DD" string (local-day granularity)
 * so we can compare and group without timezone math.
 */
const SessionLogSchema = new Schema(
  {
    childId: {
      type: Schema.Types.ObjectId,
      ref: "Child",
      required: true,
      index: true,
    },
    date: { type: String, required: true, index: true }, // "YYYY-MM-DD"
    activeMinutes: { type: Number, default: 0 },
    breaksTaken: { type: Number, default: 0 },
    sessionsCount: { type: Number, default: 0 },
    eyeBreaksTaken: { type: Number, default: 0 },
  },
  { timestamps: true }
);

SessionLogSchema.index({ childId: 1, date: 1 }, { unique: true });

const SessionLog = models.SessionLog || model("SessionLog", SessionLogSchema);
export default SessionLog;
