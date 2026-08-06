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
  setIds: (ids: string[]) => void;
};

// Mirrors wishlist changes to the database when the visitor is signed in.
async function persistWishlist(productId: string, add: boolean) {
  if (typeof window === "undefined") return;
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id;
    if (!uid) return;
    if (add) {
      await supabase.from("wishlist_items").insert({ user_id: uid, product_id: productId });
    } else {
      await supabase.from("wishlist_items").delete().eq("user_id", uid).eq("product_id", productId);
    }
  } catch {
    // Local wishlist still works when offline or signed out.
  }
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const adding = !get().ids.includes(id);
        set((s) => ({
          ids: adding ? [...s.ids, id] : s.ids.filter((x) => x !== id),
        }));
        void persistWishlist(id, adding);
      },
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
      setIds: (ids) => set({ ids }),
    }),
    { name: "raevn-wishlist" },
  ),
);

/** Merges the local wishlist into the database and pulls the saved list back. */
export async function syncWishlistWithDb() {
  if (typeof window === "undefined") return;
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data: userRes } = await supabase.auth.getUser();
    const uid = userRes.user?.id;
    if (!uid) return;

    const local = useWishlist.getState().ids;
    if (local.length > 0) {
      await supabase
        .from("wishlist_items")
        .upsert(local.map((product_id) => ({ user_id: uid, product_id })), {
          onConflict: "user_id,product_id",
          ignoreDuplicates: true,
        });
    }
    const { data } = await supabase.from("wishlist_items").select("product_id").eq("user_id", uid);
    if (data) useWishlist.getState().setIds(data.map((r) => r.product_id));
  } catch {
    // Non-fatal: the local wishlist remains authoritative.
  }
}


export function formatINR(v: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
}
