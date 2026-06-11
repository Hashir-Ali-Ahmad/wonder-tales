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
    // v6.8 — kid's date of birth as "YYYY-MM-DD". Optional: only set
    // when the parent fills it in via the kid-profile form. Used to
    // fire the once-a-year birthday takeover on the dashboard.
    dob: { type: String, default: "" },
    // Year integer (e.g. 2026) of the last birthday celebration that
    // we already showed. Prevents the takeover from re-firing every
    // time the kid loads the dashboard on their birthday.
    lastBirthdayCelebrated: { type: Number, default: 0 },
    progress: {
      xp: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      badges: [String],
      streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActiveDate: { type: String },  // "YYYY-MM-DD" for easy comparison
        // v6.8 — earned forgiveness tokens. The kid banks 1 shield
        // every 7 consecutive active days (capped at MAX_SHIELDS). On
        // a one-day gap the shield is consumed instead of the streak
        // resetting, so busy Pakistani-family days don't wipe a hard-
        // earned run. lastShieldEarnedAt is the streak.current value
        // at which the most recent shield was awarded — used so we
        // award one shield per 7-day band, not every day past day 7.
        shields: { type: Number, default: 0 },
        lastShieldEarnedAt: { type: Number, default: 0 },
      },
      // Tracing mastery — one entry per glyph the kid has practised.
      // `attempts` and `bestScore` accumulate; `masteredAt` is set the
      // moment the mastery threshold (3 sessions ≥ 2 stars) is hit and
      // never cleared after that — the badge sticks.
      letterAttempts: {
        type: Map,
        of: new Schema(
          {
            attempts: { type: Number, default: 0 },
            bestScore: { type: Number, default: 0 }, // 0..100 composite
            bestStars: { type: Number, default: 0 }, // 0..3
            sessionsAtTwoStars: { type: Number, default: 0 },
            lastAt: { type: Date },
            masteredAt: { type: Date },
          },
          { _id: false }
        ),
        default: () => ({}),
      },
      // Convenience flat list of mastered glyphs (e.g. ["A", "B", "1"])
      // — derivable from letterAttempts but cached for fast grid renders.
      masteredLetters: { type: [String], default: [] },
      // === v6.7 Star Bank ===
      // `stars` is the spendable currency, awarded 1-per-first-mastery
      // server-side (so the count survives reloads + can't be inflated
      // by replaying a module). `ownedItems` is the kid's inventory —
      // outfit + theme IDs purchased from /child/shop. `equipped...`
      // record what is currently worn so the owl + dashboard render
      // the right skin on every page without re-reading inventory.
      stars: { type: Number, default: 0 },
      ownedItems: { type: [String], default: [] },
      equippedOwlOutfit: { type: String, default: "" },
      equippedTheme: { type: String, default: "" },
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
    // Items the kid has starred. Stored as plain strings (book/cartoon/story
    // _ids) so we never have to validate cross-collection references.
    favorites: {
      books: { type: [String], default: [] },
      cartoons: { type: [String], default: [] },
      stories: { type: [String], default: [] },
    },
    // Pediatric eye-health & screen-time controls — set by the parent.
    // Defaults align with AAP guidance (≤1h for ages 3-5, ≤2h for 6-8).
    screenSafety: {
      maxSessionMinutes: { type: Number, default: 45 },
      cooldownMinutes: { type: Number, default: 15 },
      bedtimeStart: { type: String, default: "20:00" },
      bedtimeEnd: { type: String, default: "07:00" },
      eyeBreakEnabled: { type: Boolean, default: true },
      blinkReminderEnabled: { type: Boolean, default: true },
      // Sensory / inclusivity
      calmMode: { type: Boolean, default: false },
      colorBlindMode: { type: Boolean, default: false },
      // Posture / distance reminder — opt-in by parent. Periodic nudges
      // tell the kid to sit a bit further from the screen. We deliberately
      // do not use the camera by default; it is a time-based reminder.
      distanceWarningEnabled: { type: Boolean, default: false },
      // Soft / bedtime warm-tint mode. "auto" applies the filter
      // between 19:00 and 07:00; "on" forces it; "off" disables it.
      // Persisted per-child so the preference follows the kid across
      // devices.
      // Default changed from "auto" → "off" in v6.8.1 — auto-on at
      // dusk surprised parents who read the warm tint as "the screen
      // is dimmed / something is wrong" rather than an intentional
      // bedtime feature. Soft mode is now opt-in via the comfort dock
      // or the parent's Screen Time settings, with auto / on / off
      // still available there.
      softMode: {
        type: String,
        enum: ["auto", "on", "off"],
        default: "off",
      },
    },
  },
  { timestamps: true }
);

const Child = models.Child || model("Child", ChildSchema);

export default Child;
