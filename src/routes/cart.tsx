import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";
import { cartKey, formatINR, useCart } from "@/lib/store";
import { useState } from "react";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Shopping Bag — RAEVN" },
      { name: "description", content: "Review the pieces in your RAEVN shopping bag, apply a coupon, and proceed to secure checkout with free shipping over ₹4,999." },
      { property: "og:title", content: "Shopping Bag — RAEVN" },
      { property: "og:description", content: "Review the pieces in your RAEVN shopping bag and proceed to secure checkout." },
      { property: "og:url", content: "https://raevn-india.lovable.app/cart" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/cart" }],
  }),
  component: Cart,
});

function Cart() {
  const { items, setQty, remove } = useCart();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const shipping = subtotal > 4999 || subtotal === 0 ? 0 : 199;
  const gst = Math.round((subtotal - applied) * 0.05);
  const total = subtotal - applied + shipping + gst;

  if (items.length === 0) {
    return (
      <div className="container-luxe py-32 text-center">
        <h1 className="font-display text-4xl md:text-5xl">Your bag is empty</h1>
        <p className="text-muted-foreground mt-4">Discover the current collection.</p>
        <Link to="/shop" className="mt-8 inline-block tracked border border-gold text-gold px-8 py-4 hover:bg-gold hover:text-gold-foreground transition">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="container-luxe py-16">
      <h1 className="font-display text-4xl md:text-5xl mb-12">Shopping Bag</h1>
      <div className="grid lg:grid-cols-[1fr_400px] gap-12">
        <div className="divide-y divide-border">
          {items.map((it) => {
            const k = cartKey(it);
            return (
              <div key={k} className="flex gap-4 md:gap-6 py-6">
                <img src={it.image} alt={it.name} className="w-24 md:w-32 aspect-[4/5] object-cover" />
                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link to="/shop/$slug" params={{ slug: it.slug }} className="font-medium hover:text-gold">{it.name}</Link>
                      <div className="mt-1 text-xs text-muted-foreground">{it.color} · Size {it.size}</div>
                    </div>
                    <div className="text-right">{formatINR(it.price * it.qty)}</div>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center border border-border">
                      <button onClick={() => setQty(k, it.qty - 1)} className="p-2 hover:text-gold"><Minus className="h-3 w-3" /></button>
                      <span className="w-8 text-center text-sm">{it.qty}</span>
                      <button onClick={() => setQty(k, it.qty + 1)} className="p-2 hover:text-gold"><Plus className="h-3 w-3" /></button>
                    </div>
                    <button onClick={() => remove(k)} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-2">
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="bg-card p-8 h-fit lg:sticky lg:top-28">
          <h3 className="font-display text-2xl mb-6">Order Summary</h3>
          <div className="flex gap-2 mb-6">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Coupon"
              className="flex-1 bg-transparent border border-border px-4 py-3 text-sm outline-none focus:border-gold"
            />
            <button
              onClick={() => {
                if (coupon.trim().toUpperCase() === "RAEVN10") setApplied(Math.round(subtotal * 0.1));
                else setApplied(0);
              }}
              className="tracked border border-gold text-gold px-4 hover:bg-gold hover:text-gold-foreground transition"
            >
              Apply
            </button>
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
            {applied > 0 && <div className="flex justify-between text-gold"><dt>Discount (RAEVN10)</dt><dd>− {formatINR(applied)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? formatINR(shipping) : "Free"}</dd></div>
            <div className="flex justify-between text-muted-foreground"><dt>GST (5%)</dt><dd>{formatINR(gst)}</dd></div>
            <div className="flex justify-between pt-4 border-t border-border font-display text-xl"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
          </dl>
          <Link to="/checkout" className="mt-6 block text-center bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition">
            Proceed to Checkout
          </Link>
          <div className="mt-4 text-xs text-muted-foreground text-center">Try coupon <span className="text-gold">RAEVN10</span> for 10% off.</div>
        </aside>
      </div>
    </div>
  );
}
