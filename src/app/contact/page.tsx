"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function ContactPage() {
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Thanks! We'll get back to you within 24 hours.");
      (e.target as HTMLFormElement).reset();
      setLoading(false);
    }, 800);
  };

  const details = [
    { icon: Mail, label: "Email", value: "support@booklet.pk" },
    { icon: Phone, label: "Phone", value: "+92 300 1234567" },
    { icon: MapPin, label: "Office", value: "Lahore, Pakistan" },
  ];

  return (
    <div className="container max-w-5xl py-14">
      <div className="text-center">
        <h1 className="font-serif text-4xl font-bold text-foreground">Get in touch</h1>
        <p className="mt-2 text-muted-foreground">We&apos;d love to hear from you.</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={submit}
          className="space-y-4 rounded-2xl border border-border bg-card p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required placeholder="Your name" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required placeholder="you@example.com" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" required placeholder="How can we help?" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" required className="min-h-[140px]" placeholder="Write your message…" />
          </div>
          <Button type="submit" variant="accent" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send message
          </Button>
        </motion.form>

        <div className="space-y-4">
          {details.map((d) => (
            <div key={d.label} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <d.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm text-muted-foreground">{d.label}</div>
                <div className="font-medium text-foreground">{d.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
