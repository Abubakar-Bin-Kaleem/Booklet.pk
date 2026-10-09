import type { Listing } from "@/types";

/**
 * Demo catalogue used as a graceful fallback so the storefront looks complete
 * before the database is seeded. Run `npm run seed` to load real records.
 */
const cover = (id: string) => `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

function make(partial: Partial<Listing> & { title: string; author: string }): Listing {
  return {
    _id: Math.random().toString(36).slice(2),
    slug: partial.title.toLowerCase().replace(/\s+/g, "-"),
    type: "book",
    category: "fiction",
    description:
      "A beautifully crafted read available instantly on Booklet.pk. Buy once and enjoy across all your devices, online or offline.",
    price: 499,
    currency: "PKR",
    language: "English",
    coverImage: cover("photo-1544947950-fa07a98d237f"),
    seller: { _id: "s1", name: "Booklet Press", isVerifiedSeller: true },
    downloadCount: 120,
    views: 2400,
    salesCount: 320,
    ratingAvg: 4.6,
    ratingCount: 84,
    createdAt: new Date().toISOString(),
    ...partial,
  } as Listing;
}

export const SAMPLE_LISTINGS: Listing[] = [
  make({ title: "The Lantern Keeper", author: "Sara Khan", price: 599, ratingAvg: 4.8, coverImage: cover("photo-1544947950-fa07a98d237f"), isTrending: true, isFeatured: true }),
  make({ title: "Echoes of Lahore", author: "Imran Ali", price: 450, category: "urdu-literature", coverImage: cover("photo-1543002588-bfa74002ed7e"), isFeatured: true }),
  make({ title: "Quantum Minds", author: "Dr. Ayesha Noor", price: 899, category: "technology", coverImage: cover("photo-1532012197267-da84d127e765"), isTrending: true }),
  make({ title: "The Silk Route", author: "Bilal Ahmed", price: 650, category: "non-fiction", coverImage: cover("photo-1512820790803-83ca734da794"), isFeatured: true }),
  make({ title: "Midnight Bazaar", author: "Hina Raza", price: 399, category: "fiction", coverImage: cover("photo-1495446815901-a7297e633e8d") }),
  make({ title: "Code & Coffee", author: "Usman Tariq", price: 750, category: "technology", coverImage: cover("photo-1517842645767-c639042777db"), isTrending: true }),
  make({ title: "Daily Herald — Weekend", author: "Herald Media", type: "newspaper", price: 49, category: "newspapers", coverImage: cover("photo-1504711434969-e33886168f5c") }),
  make({ title: "Karachi Times", author: "KT Group", type: "newspaper", price: 39, category: "newspapers", coverImage: cover("photo-1495020689067-958852a7765e") }),
  make({ title: "Tech Monthly", author: "TM Publishing", type: "magazine", price: 199, category: "magazines", coverImage: cover("photo-1586075010923-2dd4570fb338") }),
  make({ title: "Galaxy Raiders #4", author: "Comic Forge", type: "comic", price: 149, category: "comics", coverImage: cover("photo-1612036782180-6f0b6cd846fe"), isTrending: true }),
  make({ title: "Shadow Hunter", author: "Inkwell Studio", type: "comic", price: 129, category: "comics", coverImage: cover("photo-1601645191163-3fc0d5d64e35") }),
  make({ title: "Mindful Mornings", author: "Zara Sheikh", price: 350, category: "self-help", coverImage: cover("photo-1481627834876-b7833e8f5570") }),
];

export const SAMPLE_TESTIMONIALS = [
  {
    name: "Fatima Z.",
    role: "Avid Reader, Karachi",
    quote:
      "Booklet.pk completely changed how I read. I bought three novels at midnight and was reading instantly. The reader is gorgeous.",
    avatar: "https://ui-avatars.com/api/?name=Fatima+Z&background=b4824a&color=fff",
  },
  {
    name: "Ahmed R.",
    role: "Independent Author",
    quote:
      "As a seller, publishing my book took ten minutes. The dashboard analytics help me understand exactly what my readers love.",
    avatar: "https://ui-avatars.com/api/?name=Ahmed+R&background=6b4423&color=fff",
  },
  {
    name: "Mehwish K.",
    role: "Student, Lahore",
    quote:
      "Affordable newspapers and academic PDFs in one place. I cancelled three subscriptions after finding everything here.",
    avatar: "https://ui-avatars.com/api/?name=Mehwish+K&background=c97b3a&color=fff",
  },
];
