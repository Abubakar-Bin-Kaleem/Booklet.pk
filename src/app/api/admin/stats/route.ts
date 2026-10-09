import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Listing from "@/models/Listing";
import Order from "@/models/Order";
import { requireRole, handler, ok } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** Admin dashboard analytics. */
export const GET = handler(async (req: NextRequest) => {
  requireRole(req, "admin");
  await connectDB();

  const [totalUsers, totalListings, paidOrders, revenueAgg, topSellers, popularCategories] =
    await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      Order.countDocuments({ status: "paid" }),
      Order.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
      Listing.aggregate([
        { $group: { _id: "$seller", sales: { $sum: "$salesCount" }, listings: { $sum: 1 } } },
        { $sort: { sales: -1 } },
        { $limit: 5 },
        {
          $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "seller" },
        },
        { $unwind: "$seller" },
        { $project: { name: "$seller.name", avatar: "$seller.avatar", sales: 1, listings: 1 } },
      ]),
      Listing.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 }, sales: { $sum: "$salesCount" } } },
        { $sort: { sales: -1 } },
        { $limit: 6 },
      ]),
    ]);

  return ok({
    totalUsers,
    totalListings,
    totalOrders: paidOrders,
    totalRevenue: revenueAgg[0]?.total || 0,
    topSellers,
    popularCategories,
  });
});
