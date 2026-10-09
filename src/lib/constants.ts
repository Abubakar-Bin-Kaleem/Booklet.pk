export const CONTENT_TYPES = [
  "book",
  "newspaper",
  "magazine",
  "comic",
  "pdf",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export const CATEGORIES = [
  { slug: "fiction", name: "Fiction", icon: "BookOpen" },
  { slug: "non-fiction", name: "Non-Fiction", icon: "Library" },
  { slug: "urdu-literature", name: "Urdu Literature", icon: "Feather" },
  { slug: "academic", name: "Academic & Study", icon: "GraduationCap" },
  { slug: "comics", name: "Comics & Manga", icon: "Sparkles" },
  { slug: "newspapers", name: "Newspapers", icon: "Newspaper" },
  { slug: "magazines", name: "Magazines", icon: "BookMarked" },
  { slug: "religion", name: "Religion & Spirituality", icon: "Moon" },
  { slug: "children", name: "Children", icon: "Baby" },
  { slug: "business", name: "Business & Finance", icon: "TrendingUp" },
  { slug: "technology", name: "Technology", icon: "Cpu" },
  { slug: "self-help", name: "Self-Help", icon: "Heart" },
] as const;

export const FILE_FORMATS = ["pdf", "epub", "cbz"] as const;

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_FILE_SIZE = 60 * 1024 * 1024; // 60 MB

export const SITE = {
  name: "Booklet.pk",
  tagline: "Your Digital Book Platform",
  description:
    "Booklet.pk is Pakistan's premium digital marketplace for books, newspapers, magazines, comics and PDFs. Browse, buy, download and read instantly.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://booklet-pk.duckdns.org",
};
