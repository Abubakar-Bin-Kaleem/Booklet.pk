import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReadingProgress extends Document {
  user: Types.ObjectId;
  listing: Types.ObjectId;
  currentPage: number;
  totalPages: number;
  percent: number;
  bookmarks: number[];
  lastReadAt: Date;
}

const ReadingProgressSchema = new Schema<IReadingProgress>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    currentPage: { type: Number, default: 1 },
    totalPages: { type: Number, default: 0 },
    percent: { type: Number, default: 0 },
    bookmarks: [Number],
    lastReadAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ReadingProgressSchema.index({ user: 1, listing: 1 }, { unique: true });

const ReadingProgress: Model<IReadingProgress> =
  mongoose.models.ReadingProgress ||
  mongoose.model<IReadingProgress>("ReadingProgress", ReadingProgressSchema);

export default ReadingProgress;
