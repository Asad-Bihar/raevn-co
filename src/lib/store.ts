import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  qty: number;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const key = (i: Pick<CartItem, "id" | "size" | "color">) =>
  `${i.id}::${i.size}::${i.color}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const k = key(item);
          const existing = s.items.find((x) => key(x) === k);
          if (existing) {
            return {
              items: s.items.map((x) =>
                key(x) === k ? { ...x, qty: x.qty + item.qty } : x,
              ),
            };
          }
          return { items: [...s.items, item] };
        }),
      remove: (k) => set((s) => ({ items: s.items.filter((x) => key(x) !== k) })),
      setQty: (k, qty) =>
        set((s) => ({
          items: s.items.map((x) => (key(x) === k ? { ...x, qty: Math.max(1, qty) } : x)),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "raevn-cart" },
  ),
);

export const cartKey = key;

type WishlistState = {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((s) => ({
          ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id],
        })),
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "raevn-wishlist" },
  ),
);

export function formatINR(v: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}
