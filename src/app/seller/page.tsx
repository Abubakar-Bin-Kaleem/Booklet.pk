"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  TrendingUp,
  Eye,
  Download,
  DollarSign,
  X,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UploadField } from "@/components/seller/upload-field";
import { useAuth } from "@/components/providers/auth-provider";
import { CATEGORIES, CONTENT_TYPES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import api from "@/lib/axios";
import { toast } from "sonner";
import type { Listing } from "@/types";

const EMPTY = {
  title: "",
  author: "",
  type: "book",
  category: "fiction",
  description: "",
  price: 0,
  language: "English",
  coverImage: "",
  fileUrl: "",
  fileFormat: "pdf",
  pageCount: 0,
  previewPages: 5,
};

export default function SellerPage() {
  const { user, loading: authLoading, refresh } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [totals, setTotals] = useState({ sales: 0, views: 0, downloads: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);

  const isSeller = user?.role === "seller" || user?.role === "admin";

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/seller");
  }, [authLoading, user, router]);

  const load = () => {
    api
      .get("/seller/stats")
      .then(({ data }) => {
        setListings(data.data.listings);
        setTotals(data.data.totals);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isSeller) load();
    else setLoading(false);
  }, [isSeller]);

  const openCreate = () => {
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (l: Listing) => {
    setForm({
      title: l.title,
      author: l.author,
      type: l.type,
      category: l.category,
      description: l.description,
      price: l.price,
      language: l.language,
      coverImage: l.coverImage,
      fileUrl: l.fileUrl || "",
      fileFormat: l.fileFormat || "pdf",
      pageCount: l.pageCount || 0,
      previewPages: l.previewPages || 5,
    });
    setEditingId(l._id);
    setShowForm(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), pageCount: Number(form.pageCount) };
      if (editingId) {
        await api.put(`/listings/${editingId}`, payload);
        toast.success("Listing updated");
      } else {
        await api.post("/listings", payload);
        toast.success("Listing published!");
      }
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this listing permanently?")) return;
    try {
      await api.delete(`/listings/${id}`);
      toast.success("Listing deleted");
      load();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const becomeSeller = async () => {
    try {
      await api.patch("/users/me", { becomeSeller: true });
      await refresh();
      toast.success("Welcome aboard! You're now a seller.");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  if (!isSeller) {
    return (
      <div className="container flex min-h-[50vh] flex-col items-center justify-center text-center">
        <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/10 text-accent">
          <Store className="h-9 w-9" />
        </span>
        <h1 className="font-serif text-2xl font-bold text-foreground">Become a Seller</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          Publish and sell your books, comics, magazines and PDFs to readers across Pakistan.
        </p>
        <Button onClick={becomeSeller} variant="accent" size="lg" className="mt-6">
          Start selling
        </Button>
      </div>
    );
  }

  const stats = [
    { label: "Total revenue", value: formatPrice(totals.revenue), icon: DollarSign },
    { label: "Total sales", value: totals.sales, icon: TrendingUp },
    { label: "Total views", value: totals.views, icon: Eye },
    { label: "Downloads", value: totals.downloads, icon: Download },
  ];

  return (
    <div className="container py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Seller Studio</h1>
          <p className="mt-1 text-muted-foreground">Manage your catalogue and track performance.</p>
        </div>
        <Button onClick={openCreate} variant="accent">
          <Plus className="h-4 w-4" /> New listing
        </Button>
      </div>

      {/* Analytics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{s.label}</span>
              <s.icon className="h-4 w-4 text-accent" />
            </div>
            <div className="mt-2 font-serif text-2xl font-bold text-foreground">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Listings */}
      <h2 className="mt-12 font-serif text-2xl font-bold text-foreground">
        Your Listings ({listings.length})
      </h2>
      {listings.length === 0 ? (
        <p className="mt-4 text-muted-foreground">No listings yet. Create your first one!</p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
          {listings.map((l) => (
            <div key={l._id} className="flex items-center gap-4 border-b border-border p-4 last:border-0">
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image src={l.coverImage} alt={l.title} fill className="object-cover" sizes="48px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/book/${l._id}`} className="line-clamp-1 font-medium text-foreground hover:text-accent">
                  {l.title}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="muted" className="capitalize">{l.type}</Badge>
                  <span>{formatPrice(l.price)}</span>
                  <span>· {l.salesCount} sales</span>
                  <span>· {l.views} views</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(l)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => remove(l._id)} className="text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          >
            <motion.form
              initial={{ scale: 0.96, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={save}
              className="my-8 w-full max-w-2xl space-y-4 rounded-3xl border border-border bg-card p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-foreground">
                  {editingId ? "Edit listing" : "Create listing"}
                </h3>
                <Button type="button" variant="ghost" size="icon" onClick={() => setShowForm(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Title</Label>
                  <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Author</Label>
                  <Input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Price (PKR)</Label>
                  <Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>{c.name}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Language</Label>
                  <Input value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Pages</Label>
                  <Input type="number" min={0} value={form.pageCount} onChange={(e) => setForm({ ...form, pageCount: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Description</Label>
                  <Textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <UploadField
                    kind="image"
                    label="Cover image"
                    accept="image/*"
                    value={form.coverImage}
                    onChange={(url) => setForm({ ...form, coverImage: url })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <UploadField
                    kind="file"
                    label="Content file (PDF / EPUB / CBZ)"
                    accept=".pdf,.epub,.cbz,application/pdf"
                    value={form.fileUrl}
                    onChange={(url) => setForm({ ...form, fileUrl: url })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? "Save changes" : "Publish listing"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
