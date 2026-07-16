import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { formatINR, useCart } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — RAEVN" },
      { name: "description", content: "Secure RAEVN checkout — enter shipping details and pay by Razorpay (card, UPI, wallets, netbanking) or Cash on Delivery." },
      { property: "og:title", content: "Checkout — RAEVN" },
      { property: "og:description", content: "Secure RAEVN checkout with Razorpay or Cash on Delivery." },
      { property: "og:url", content: "https://raevn-india.lovable.app/checkout" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/checkout" }],
  }),
  component: Checkout,
});

function Checkout() {
  const { items, clear } = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [method, setMethod] = useState<"razorpay" | "cod">("razorpay");
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const shipping = subtotal > 4999 ? 0 : 199;
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + gst;

  if (items.length === 0) {
    return (
      <div className="container-luxe py-32 text-center">
        <h1 className="font-display text-4xl">Your bag is empty</h1>
      </div>
    );
  }

  return (
    <div className="container-luxe py-16">
      <h1 className="font-display text-4xl md:text-5xl mb-12">Checkout</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPlacing(true);
          setTimeout(() => {
            clear();
            toast.success("Order placed", { description: "A confirmation has been sent to your inbox." });
            navigate({ to: "/account" });
          }, 1200);
        }}
        className="grid lg:grid-cols-[1fr_400px] gap-12"
      >
        <div className="space-y-10">
          <fieldset>
            <legend className="font-display text-2xl mb-6">Contact</legend>
            <div className="grid md:grid-cols-2 gap-4">
              <input required placeholder="Email" type="email" className="input-luxe" />
              <input required placeholder="Phone" type="tel" className="input-luxe" />
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl mb-6">Shipping Address</legend>
            <div className="grid md:grid-cols-2 gap-4">
              <input required placeholder="First name" className="input-luxe" />
              <input required placeholder="Last name" className="input-luxe" />
              <input required placeholder="Address" className="input-luxe md:col-span-2" />
              <input placeholder="Apartment, floor (optional)" className="input-luxe md:col-span-2" />
              <input required placeholder="City" className="input-luxe" />
              <input required placeholder="State" className="input-luxe" />
              <input required placeholder="Pincode" className="input-luxe" />
              <input required placeholder="Country" defaultValue="India" className="input-luxe" />
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl mb-6">Payment</legend>
            <div className="space-y-3">
              {[
                { id: "razorpay", label: "Razorpay · Card, UPI, Wallets, Netbanking" },
                { id: "cod", label: "Cash on Delivery (₹49 handling)" },
              ].map((m) => (
                <label key={m.id} className={`flex items-center gap-3 p-4 border cursor-pointer transition ${method === m.id ? "border-gold" : "border-border"}`}>
                  <input type="radio" name="pay" checked={method === m.id} onChange={() => setMethod(m.id as "razorpay" | "cod")} className="accent-gold" />
                  <span className="text-sm">{m.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl mb-4">Order notes</legend>
            <textarea rows={3} placeholder="Notes (optional)" className="input-luxe w-full resize-none" />
          </fieldset>
        </div>

        <aside className="bg-card p-8 h-fit lg:sticky lg:top-28">
          <h3 className="font-display text-xl mb-6">Your Order</h3>
          <ul className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
            {items.map((i, idx) => (
              <li key={idx} className="flex gap-3">
                <img src={i.image} alt={i.name} className="w-14 aspect-[4/5] object-cover" />
                <div className="flex-1 text-xs">
                  <div className="font-medium">{i.name}</div>
                  <div className="text-muted-foreground">{i.color} · {i.size} · × {i.qty}</div>
                </div>
                <div className="text-xs">{formatINR(i.price * i.qty)}</div>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 text-sm border-t border-border pt-4">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping ? formatINR(shipping) : "Free"}</dd></div>
            <div className="flex justify-between text-muted-foreground"><dt>GST</dt><dd>{formatINR(gst)}</dd></div>
            <div className="flex justify-between pt-3 border-t border-border font-display text-xl"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
          </dl>
          <button disabled={placing} className="mt-6 w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60">
            {placing ? "Placing…" : `Place Order · ${formatINR(total)}`}
          </button>
          <p className="mt-3 text-xs text-muted-foreground text-center">Secure payment · SSL encrypted</p>
        </aside>
      </form>

      <style>{`.input-luxe{background:transparent;border:1px solid var(--border);padding:.9rem 1rem;font-size:.875rem;outline:none;transition:border-color .2s}.input-luxe:focus{border-color:var(--gold)}`}</style>
    </div>
  );
}
