/**
 * TypeScript interfaces for Mongoose documents.
 * Use these instead of `any` when iterating over arrays of subdocuments
 * (learningHistory, assignments, etc.) on fetched Child documents.
 */

import type { Types } from "mongoose";

export interface LearningHistoryEntry {
  module?: string;
  itemId?: string;
  score?: number;
  accuracy?: number;
  completedAt?: Date;
}

export interface Assignment {
  /** Mongoose auto-adds an _id to every subdocument; expose it so the
      dashboard can build mission URLs that reference a specific assignment. */
  _id?: Types.ObjectId | string;
  module: string;
  title?: string;
  status: "pending" | "completed";
  assignedAt: Date;
}

export interface ChildProgress {
  xp: number;
  level: number;
  badges: string[];
}

export interface ChildDocument {
  _id: Types.ObjectId;
  parentId: Types.ObjectId;
  username: string;
  password: string;
  name: string;
  avatar?: string;
  progress?: ChildProgress;
  assignments?: Assignment[];
  learningHistory?: LearningHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

export interface StoryDocument {
  _id: Types.ObjectId;
  childId: Types.ObjectId;
  title: string;
  content: string;
  moral?: string;
  theme?: string;
  character?: string;
  level?: "beginner" | "intermediate" | "advanced";
  audioUrl?: string;
  imgUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
