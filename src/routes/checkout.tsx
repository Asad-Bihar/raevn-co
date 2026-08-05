import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { formatINR, useCart } from "@/lib/store";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { createCheckoutOrder, verifyCheckoutPayment } from "@/lib/checkout.functions";

export const Route = createFileRoute("/checkout")({
  ssr: false,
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

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

function Checkout() {
  const { items, clear } = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<"razorpay" | "cod">("razorpay");
  const placeOrder = useServerFn(createCheckoutOrder);
  const verifyPayment = useServerFn(verifyCheckoutPayment);

  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const shipping = (subtotal > 4999 ? 0 : 199) + (method === "cod" ? 49 : 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + gst;

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (!data.user) {
        navigate({ to: "/login", search: { redirect: "/checkout" } as never, replace: true });
        return;
      }
      setEmail(data.user.email ?? "");
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (placing) return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      items: items.map((i) => ({ product_id: i.id, size: i.size, color: i.color, qty: i.qty })),
      email: String(fd.get("email") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      ship_first_name: String(fd.get("first_name") ?? ""),
      ship_last_name: String(fd.get("last_name") ?? ""),
      ship_address: String(fd.get("address") ?? ""),
      ship_apartment: String(fd.get("apartment") ?? "") || null,
      ship_city: String(fd.get("city") ?? ""),
      ship_state: String(fd.get("state") ?? ""),
      ship_pincode: String(fd.get("pincode") ?? ""),
      ship_country: String(fd.get("country") ?? "India"),
      notes: String(fd.get("notes") ?? "") || null,
      payment_method: method,
    };

    setPlacing(true);
    try {
      const res = await placeOrder({ data: payload });

      if (res.paid || !res.razorpay) {
        clear();
        toast.success("Order placed", { description: `Order ${res.orderNumber} confirmed.` });
        navigate({ to: "/order/$id", params: { id: res.orderId } });
        return;
      }

      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load the payment gateway. Check your connection.");

      const rzp = new window.Razorpay!({
        key: res.razorpay.keyId,
        amount: res.razorpay.amount,
        currency: "INR",
        name: "RAEVN",
        description: `Order ${res.orderNumber}`,
        order_id: res.razorpay.orderId,
        prefill: { name: `${payload.ship_first_name} ${payload.ship_last_name}`, email: payload.email, contact: payload.phone },
        theme: { color: "#c9a227" },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            toast.error("Payment cancelled", { description: "Your order is saved as pending — you can retry from your account." });
          },
        },
        handler: async (r: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            await verifyPayment({
              data: {
                order_id: res.orderId,
                razorpay_order_id: r.razorpay_order_id,
                razorpay_payment_id: r.razorpay_payment_id,
                razorpay_signature: r.razorpay_signature,
              },
            });
            clear();
            toast.success("Payment successful", { description: `Order ${res.orderNumber} confirmed.` });
            navigate({ to: "/order/$id", params: { id: res.orderId } });
          } catch (err) {
            setPlacing(false);
            toast.error("Payment verification failed", { description: err instanceof Error ? err.message : "Please contact support." });
          }
        },
      } as Record<string, unknown>);

      rzp.on("payment.failed", (resp: unknown) => {
        setPlacing(false);
        const desc = (resp as { error?: { description?: string } })?.error?.description;
        toast.error("Payment failed", { description: desc ?? "Please try another method." });
      });

      rzp.open();
    } catch (err) {
      setPlacing(false);
      toast.error("Could not place order", { description: err instanceof Error ? err.message : "Please try again." });
    }
  }

  if (!ready) {
    return <div className="container-luxe py-32 text-center text-sm text-muted-foreground">Preparing secure checkout…</div>;
  }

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
      <form onSubmit={submit} className="grid lg:grid-cols-[1fr_400px] gap-12">
        <div className="space-y-10">
          <fieldset>
            <legend className="font-display text-2xl mb-6">Contact</legend>
            <div className="grid md:grid-cols-2 gap-4">
              <input required name="email" defaultValue={email} placeholder="Email" type="email" className="input-luxe" />
              <input required name="phone" placeholder="Phone" type="tel" className="input-luxe" />
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl mb-6">Shipping Address</legend>
            <div className="grid md:grid-cols-2 gap-4">
              <input required name="first_name" placeholder="First name" className="input-luxe" />
              <input required name="last_name" placeholder="Last name" className="input-luxe" />
              <input required name="address" placeholder="Address" className="input-luxe md:col-span-2" />
              <input name="apartment" placeholder="Apartment, floor (optional)" className="input-luxe md:col-span-2" />
              <input required name="city" placeholder="City" className="input-luxe" />
              <input required name="state" placeholder="State" className="input-luxe" />
              <input required name="pincode" placeholder="Pincode" className="input-luxe" />
              <input required name="country" placeholder="Country" defaultValue="India" className="input-luxe" />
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
            <textarea name="notes" rows={3} placeholder="Notes (optional)" className="input-luxe w-full resize-none" />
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
            {placing ? "Processing…" : `Place Order · ${formatINR(total)}`}
          </button>
          <p className="mt-3 text-xs text-muted-foreground text-center">Secure payment · SSL encrypted · Totals verified on our servers</p>
        </aside>
      </form>

      <style>{`.input-luxe{background:transparent;border:1px solid var(--border);padding:.9rem 1rem;font-size:.875rem;outline:none;transition:border-color .2s}.input-luxe:focus{border-color:var(--gold)}`}</style>
    </div>
  );
}
