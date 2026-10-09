"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users,
  BookOpen,
  DollarSign,
  ShoppingBag,
  Loader2,
  Ban,
  CheckCircle2,
  Star,
  Flame,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice } from "@/lib/utils";
import api from "@/lib/axios";
import { toast } from "sonner";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!authLoading && !isAdmin) router.push("/");
  }, [authLoading, isAdmin, router]);

  const load = () => {
    Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/users"),
      api.get("/admin/listings"),
    ])
      .then(([s, u, l]) => {
        setStats(s.data.data);
        setUsers(u.data.data.users);
        setListings(l.data.data.listings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  const updateUser = async (userId: string, patch: any) => {
    try {
      await api.patch("/admin/users", { userId, ...patch });
      toast.success("User updated");
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const updateListing = async (listingId: string, patch: any) => {
    try {
      await api.patch("/admin/listings", { listingId, ...patch });
      toast.success("Listing updated");
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const deleteListing = async (id: string) => {
    if (!confirm("Remove this listing?")) return;
    try {
      await api.delete(`/listings/${id}`);
      toast.success("Listing removed");
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (authLoading || loading || !isAdmin) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  const statTiles = [
    { label: "Total users", value: stats?.totalUsers ?? 0, icon: Users },
    { label: "Total listings", value: stats?.totalListings ?? 0, icon: BookOpen },
    { label: "Paid orders", value: stats?.totalOrders ?? 0, icon: ShoppingBag },
    { label: "Revenue", value: formatPrice(stats?.totalRevenue ?? 0), icon: DollarSign },
  ];

  return (
    <div className="container py-10">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-accent" />
        <h1 className="font-serif text-3xl font-bold text-foreground">Admin Panel</h1>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statTiles.map((s) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <s.icon className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-2 font-serif text-2xl font-bold text-foreground">{s.value}</div>
          </motion.div>
        ))}
      </div>

      <Tabs defaultValue="users" className="mt-10">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="listings">Listings</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-0">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={u.avatar} />
                  <AvatarFallback>{u.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{u.name}</span>
                    <Badge variant="muted" className="capitalize">{u.role}</Badge>
                    {u.isBanned && <Badge variant="warning">Banned</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {u.role !== "admin" && (
                    <Button
                      size="sm"
                      variant={u.role === "seller" ? "outline" : "secondary"}
                      onClick={() => updateUser(u.id, { role: u.role === "seller" ? "buyer" : "seller" })}
                    >
                      {u.role === "seller" ? "Demote" : "Make seller"}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant={u.isBanned ? "outline" : "destructive"}
                    onClick={() => updateUser(u.id, { isBanned: !u.isBanned })}
                  >
                    {u.isBanned ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                    {u.isBanned ? "Unban" : "Ban"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="listings">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {listings.map((l) => (
              <div key={l._id} className="flex flex-wrap items-center gap-3 border-b border-border p-4 last:border-0">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="line-clamp-1 font-medium text-foreground">{l.title}</span>
                    {l.isFeatured && <Badge variant="accent">Featured</Badge>}
                    {l.isTrending && <Badge variant="warning">Trending</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {l.author} · {l.seller?.name} · {formatPrice(l.price)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => updateListing(l._id, { isFeatured: !l.isFeatured })}>
                    <Star className="h-3.5 w-3.5" /> Feature
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => updateListing(l._id, { isTrending: !l.isTrending })}>
                    <Flame className="h-3.5 w-3.5" /> Trend
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => deleteListing(l._id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Top sellers</h3>
              <div className="mt-4 space-y-3">
                {(stats?.topSellers || []).map((s: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={s.avatar} />
                      <AvatarFallback>{s.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="flex-1 font-medium text-foreground">{s.name}</span>
                    <span className="text-sm text-muted-foreground">{s.sales} sales</span>
                  </div>
                ))}
                {(!stats?.topSellers || stats.topSellers.length === 0) && (
                  <p className="text-sm text-muted-foreground">No data yet.</p>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold text-foreground">Popular categories</h3>
              <div className="mt-4 space-y-3">
                {(stats?.popularCategories || []).map((c: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="font-medium capitalize text-foreground">{c._id?.replace("-", " ")}</span>
                    <span className="text-sm text-muted-foreground">{c.count} titles · {c.sales} sales</span>
                  </div>
                ))}
                {(!stats?.popularCategories || stats.popularCategories.length === 0) && (
                  <p className="text-sm text-muted-foreground">No data yet.</p>
                )}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
