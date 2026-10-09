import mongoose, { Schema, Document, Model, Types } from "mongoose";
import bcrypt from "bcryptjs";

export type UserRole = "buyer" | "seller" | "admin";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  googleId?: string;
  avatar?: string;
  role: UserRole;
  bio?: string;
  isVerifiedSeller: boolean;
  isBanned: boolean;
  purchasedBooks: Types.ObjectId[];
  uploadedListings: Types.ObjectId[];
  wishlist: Types.ObjectId[];
  readingHistory: { listing: Types.ObjectId; lastReadAt: Date }[];
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, select: false },
    googleId: { type: String, index: true },
    avatar: String,
    role: {
      type: String,
      enum: ["buyer", "seller", "admin"],
      default: "buyer",
    },
    bio: { type: String, maxlength: 500 },
    isVerifiedSeller: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },
    purchasedBooks: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    uploadedListings: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
    readingHistory: [
      {
        listing: { type: Schema.Types.ObjectId, ref: "Listing" },
        lastReadAt: { type: Date, default: Date.now },
      },
    ],
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = async function (candidate: string) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
