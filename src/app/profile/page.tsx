"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import api from "@/lib/axios";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, loading: authLoading, refresh } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState({ name: "", bio: "", avatar: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/profile");
    if (user) setProfile({ name: user.name, bio: user.bio || "", avatar: user.avatar || "" });
  }, [authLoading, user, router]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/users/me", profile);
      await refresh();
      toast.success("Profile updated");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/users/me", passwords);
      setPasswords({ currentPassword: "", newPassword: "" });
      toast.success("Password changed");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const becomeSeller = async () => {
    try {
      await api.patch("/users/me", { becomeSeller: true });
      await refresh();
      toast.success("You're now a seller! Visit the Seller Studio.");
      router.push("/seller");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-10">
      <div className="flex items-center gap-4">
        <Avatar className="h-20 w-20 border-2 border-border">
          <AvatarImage src={profile.avatar} />
          <AvatarFallback className="text-xl">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">{user.name}</h1>
          <p className="text-muted-foreground">{user.email}</p>
          <Badge className="mt-1 capitalize">{user.role}</Badge>
        </div>
      </div>

      <Tabs defaultValue="profile" className="mt-8">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={saveProfile}
            className="space-y-4 rounded-2xl border border-border bg-card p-6"
          >
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="avatar">Avatar URL</Label>
              <Input id="avatar" value={profile.avatar} onChange={(e) => setProfile({ ...profile, avatar: e.target.value })} placeholder="https://…" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Tell readers about yourself…" />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
            </Button>
          </motion.form>
        </TabsContent>

        <TabsContent value="security">
          <form onSubmit={changePassword} className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="space-y-1.5">
              <Label htmlFor="cur">Current password</Label>
              <Input id="cur" type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new">New password</Label>
              <Input id="new" type="password" minLength={8} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Update password
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="account">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
            {user.role === "buyer" ? (
              <div className="flex flex-col items-start gap-3">
                <div>
                  <h3 className="font-semibold text-foreground">Start selling on Booklet.pk</h3>
                  <p className="text-sm text-muted-foreground">
                    Become a seller to publish and sell your own books, comics and magazines.
                  </p>
                </div>
                <Button onClick={becomeSeller} variant="accent">
                  <Store className="h-4 w-4" /> Become a seller
                </Button>
              </div>
            ) : (
              <div>
                <h3 className="font-semibold text-foreground">Seller account</h3>
                <p className="text-sm text-muted-foreground">
                  You can publish listings from the Seller Studio.
                </p>
                <Button asChild variant="outline" className="mt-3">
                  <a href="/seller">Open Seller Studio</a>
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
