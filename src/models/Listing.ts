import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ContentType = "book" | "newspaper" | "magazine" | "comic" | "pdf";

export interface IListing extends Document {
  title: string;
  slug: string;
  author: string;
  type: ContentType;
  category: string;
  description: string;
  price: number;
  currency: string;
  language: string;
  coverImage: string;
  coverPublicId?: string;
  images: string[];
  fileUrl?: string;
  filePublicId?: string;
  fileFormat?: "pdf" | "epub" | "cbz";
  previewPages: number;
  pageCount: number;
  tags: string[];
  seller: Types.ObjectId;
  downloadCount: number;
  views: number;
  salesCount: number;
  ratingAvg: number;
  ratingCount: number;
  isFeatured: boolean;
  isTrending: boolean;
  status: "draft" | "pending" | "published" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    title: { type: String, required: true, trim: true, index: "text" },
    slug: { type: String, index: true },
    author: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["book", "newspaper", "magazine", "comic", "pdf"],
      required: true,
      index: true,
    },
    category: { type: String, required: true, index: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "PKR" },
    language: { type: String, default: "English" },
    coverImage: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&q=80",
    },
    coverPublicId: String,
    images: [String],
    fileUrl: String,
    filePublicId: String,
    fileFormat: { type: String, enum: ["pdf", "epub", "cbz"] },
    previewPages: { type: Number, default: 5 },
    pageCount: { type: Number, default: 0 },
    tags: [String],
    seller: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    downloadCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    salesCount: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["draft", "pending", "published", "rejected"],
      default: "published",
      index: true,
    },
  },
  { timestamps: true }
);

ListingSchema.index({ title: "text", author: "text", description: "text", tags: "text" });

const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", ListingSchema);

export default Listing;
