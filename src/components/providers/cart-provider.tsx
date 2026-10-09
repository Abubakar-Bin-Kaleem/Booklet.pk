"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Listing } from "@/types";

export interface CartItem {
  _id: string;
  title: string;
  author: string;
  price: number;
  coverImage: string;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  add: (listing: Listing | CartItem) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "booklet_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const add = useCallback((listing: Listing | CartItem) => {
    setItems((prev) => {
      if (prev.some((i) => i._id === listing._id)) return prev;
      return [
        ...prev,
        {
          _id: listing._id,
          title: listing.title,
          author: (listing as any).author || "",
          price: listing.price,
          coverImage: listing.coverImage,
        },
      ];
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i._id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((id: string) => items.some((i) => i._id === id), [items]);

  const total = items.reduce((sum, i) => sum + i.price, 0);

  return (
    <CartContext.Provider value={{ items, count: items.length, total, add, remove, clear, has }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
