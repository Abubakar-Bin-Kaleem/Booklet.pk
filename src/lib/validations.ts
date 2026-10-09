import { z } from "zod";
import { CONTENT_TYPES } from "./constants";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password too long"),
  role: z.enum(["buyer", "seller"]).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const listingSchema = z.object({
  title: z.string().min(2).max(160),
  author: z.string().min(1).max(120),
  type: z.enum(CONTENT_TYPES),
  category: z.string().min(1),
  description: z.string().min(10).max(5000),
  price: z.number().min(0).max(1_000_000),
  language: z.string().optional(),
  coverImage: z.string().url().optional(),
  images: z.array(z.string().url()).optional(),
  fileUrl: z.string().url().optional(),
  fileFormat: z.enum(["pdf", "epub", "cbz"]).optional(),
  previewPages: z.number().int().min(0).max(50).optional(),
  pageCount: z.number().int().min(0).optional(),
  tags: z.array(z.string()).optional(),
});

export const reviewSchema = z.object({
  listingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ListingInput = z.infer<typeof listingSchema>;
