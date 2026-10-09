export type Role = "buyer" | "seller" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  bio?: string;
  isVerifiedSeller?: boolean;
  wishlist?: string[];
  purchasedBooks?: string[];
  createdAt?: string;
}

export interface Seller {
  _id: string;
  name: string;
  avatar?: string;
  isVerifiedSeller?: boolean;
  bio?: string;
}

export type ContentType = "book" | "newspaper" | "magazine" | "comic" | "pdf";

export interface Listing {
  _id: string;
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
  images?: string[];
  fileUrl?: string;
  fileFormat?: "pdf" | "epub" | "cbz";
  previewPages?: number;
  pageCount?: number;
  tags?: string[];
  seller: Seller | string;
  downloadCount: number;
  views: number;
  salesCount: number;
  ratingAvg: number;
  ratingCount: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  status?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment?: string;
  user: { _id: string; name: string; avatar?: string };
  createdAt: string;
}

export interface OrderItem {
  listing: string;
  title: string;
  price: number;
  coverImage?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  paymentMethod: string;
  createdAt: string;
}
