/**
 * Seed script — populates MongoDB with an admin, sellers and a demo catalogue.
 * Run with: `npm run seed`
 *
 * Self-contained (inline schemas) so it doesn't depend on path aliases.
 */
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// --- Minimal .env.local loader (no dotenv dependency) ---
function loadEnv() {
  const file = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/booklet";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@booklet.pk";

const cover = (id: string) => `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("✓ Connected to", MONGODB_URI);

  const User = mongoose.model(
    "User",
    new mongoose.Schema(
      {
        name: String,
        email: { type: String, unique: true },
        password: String,
        avatar: String,
        role: String,
        isVerifiedSeller: Boolean,
        uploadedListings: [mongoose.Schema.Types.ObjectId],
      },
      { timestamps: true }
    )
  );

  const Listing = mongoose.model(
    "Listing",
    new mongoose.Schema(
      {
        title: String,
        slug: String,
        author: String,
        type: String,
        category: String,
        description: String,
        price: Number,
        currency: String,
        language: String,
        coverImage: String,
        fileFormat: String,
        pageCount: Number,
        previewPages: Number,
        seller: mongoose.Schema.Types.ObjectId,
        downloadCount: Number,
        views: Number,
        salesCount: Number,
        ratingAvg: Number,
        ratingCount: Number,
        isFeatured: Boolean,
        isTrending: Boolean,
        status: String,
      },
      { timestamps: true }
    )
  );

  await User.deleteMany({});
  await Listing.deleteMany({});
  console.log("✓ Cleared existing users & listings");

  const hash = (p: string) => bcrypt.hashSync(p, 12);

  const [admin, seller1, seller2] = await User.create([
    { name: "Booklet Admin", email: ADMIN_EMAIL, password: hash("admin1234"), role: "admin", avatar: `https://ui-avatars.com/api/?name=Admin&background=4a3322&color=fff` },
    { name: "Booklet Press", email: "press@booklet.pk", password: hash("seller1234"), role: "seller", isVerifiedSeller: true, avatar: `https://ui-avatars.com/api/?name=Booklet+Press&background=b4824a&color=fff` },
    { name: "Inkwell Studio", email: "inkwell@booklet.pk", password: hash("seller1234"), role: "seller", isVerifiedSeller: true, avatar: `https://ui-avatars.com/api/?name=Inkwell&background=c97b3a&color=fff` },
  ]);
  console.log("✓ Created admin + 2 sellers");

  const books = [
    { title: "The Lantern Keeper", author: "Sara Khan", price: 599, category: "fiction", img: "photo-1544947950-fa07a98d237f", featured: true, trending: true, rating: 4.8 },
    { title: "Echoes of Lahore", author: "Imran Ali", price: 450, category: "urdu-literature", img: "photo-1543002588-bfa74002ed7e", featured: true, rating: 4.5 },
    { title: "Quantum Minds", author: "Dr. Ayesha Noor", price: 899, category: "technology", img: "photo-1532012197267-da84d127e765", trending: true, rating: 4.7 },
    { title: "The Silk Route", author: "Bilal Ahmed", price: 650, category: "non-fiction", img: "photo-1512820790803-83ca734da794", featured: true, rating: 4.4 },
    { title: "Midnight Bazaar", author: "Hina Raza", price: 399, category: "fiction", img: "photo-1495446815901-a7297e633e8d", rating: 4.2 },
    { title: "Code & Coffee", author: "Usman Tariq", price: 750, category: "technology", img: "photo-1517842645767-c639042777db", trending: true, rating: 4.9 },
    { title: "Mindful Mornings", author: "Zara Sheikh", price: 350, category: "self-help", img: "photo-1481627834876-b7833e8f5570", rating: 4.3 },
    { title: "Business Unlocked", author: "Kamran Shah", price: 999, category: "business", img: "photo-1554224155-6726b3ff858f", featured: true, rating: 4.6 },
  ].map((b) => ({
    title: b.title, author: b.author, slug: b.title.toLowerCase().replace(/\s+/g, "-"),
    type: "book", category: b.category, price: b.price, currency: "PKR", language: "English",
    description: `${b.title} by ${b.author}. A captivating read available instantly on Booklet.pk — buy once and enjoy across all your devices, online or offline.`,
    coverImage: cover(b.img), fileFormat: "pdf", pageCount: 220, previewPages: 8,
    seller: seller1._id, downloadCount: Math.floor(Math.random() * 300), views: Math.floor(Math.random() * 3000),
    salesCount: Math.floor(Math.random() * 400), ratingAvg: b.rating, ratingCount: Math.floor(Math.random() * 120),
    isFeatured: !!b.featured, isTrending: !!b.trending, status: "published",
  }));

  const others = [
    { title: "Daily Herald — Weekend", author: "Herald Media", type: "newspaper", price: 49, category: "newspapers", img: "photo-1504711434969-e33886168f5c" },
    { title: "Karachi Times", author: "KT Group", type: "newspaper", price: 39, category: "newspapers", img: "photo-1495020689067-958852a7765e" },
    { title: "Tech Monthly", author: "TM Publishing", type: "magazine", price: 199, category: "magazines", img: "photo-1586075010923-2dd4570fb338" },
    { title: "Galaxy Raiders #4", author: "Comic Forge", type: "comic", price: 149, category: "comics", img: "photo-1612036782180-6f0b6cd846fe", trending: true },
    { title: "Shadow Hunter", author: "Inkwell Studio", type: "comic", price: 129, category: "comics", img: "photo-1601645191163-3fc0d5d64e35" },
  ].map((o) => ({
    title: o.title, author: o.author, slug: o.title.toLowerCase().replace(/[^\w]+/g, "-"),
    type: o.type, category: o.category, price: o.price, currency: "PKR", language: "English",
    description: `${o.title} — fresh content delivered digitally on Booklet.pk.`,
    coverImage: cover(o.img), fileFormat: o.type === "comic" ? "cbz" : "pdf", pageCount: o.type === "comic" ? 32 : 40,
    previewPages: 4, seller: seller2._id, downloadCount: Math.floor(Math.random() * 200),
    views: Math.floor(Math.random() * 2000), salesCount: Math.floor(Math.random() * 200),
    ratingAvg: 4.3, ratingCount: Math.floor(Math.random() * 60), isTrending: !!(o as any).trending, status: "published",
  }));

  const created = await Listing.create([...books, ...others]);
  console.log(`✓ Created ${created.length} listings`);

  console.log("\n🎉 Seed complete!");
  console.log("   Admin login:  ", ADMIN_EMAIL, "/ admin1234");
  console.log("   Seller login: ", "press@booklet.pk / seller1234");

  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
