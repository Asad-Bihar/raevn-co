import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getMyOrder } from "@/lib/checkout.functions";
import { formatINR } from "@/lib/store";
import { OrderTimeline, ShippingDetails } from "@/components/site/OrderTimeline";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/order/$id")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Order Confirmed — RAEVN" },
      { name: "description", content: "Your RAEVN order is confirmed. View your order summary, items and shipping details." },
      { property: "og:title", content: "Order Confirmed — RAEVN" },
      { property: "og:description", content: "Your RAEVN order is confirmed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderConfirmation,
});

type OrderRow = Record<string, any>;

function OrderConfirmation() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const fetchOrder = useServerFn(getMyOrder);
  const [state, setState] = useState<{ order: OrderRow; items: OrderRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (!data.user) {
        navigate({ to: "/login", replace: true });
        return;
      }
      try {
        const res = await fetchOrder({ data: { id } });
        if (active) setState(res as { order: OrderRow; items: OrderRow[] });
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Could not load this order.");
      }
    })();
    return () => {
      active = false;
    };
  }, [id, navigate, fetchOrder]);

  if (error) {
    return (
      <div className="container-luxe py-32 text-center">
        <h1 className="font-display text-4xl">Order unavailable</h1>
        <p className="text-muted-foreground mt-4">{error}</p>
        <Link to="/shop" className="mt-8 inline-block tracked border border-gold text-gold px-8 py-4 hover:bg-gold hover:text-gold-foreground transition">Continue Shopping</Link>
      </div>
    );
  }

  if (!state) {
    return <div className="container-luxe py-32 text-center text-sm text-muted-foreground">Loading your order…</div>;
  }

  const { order, items } = state;
  const paid = order.status !== "pending" || order.payment_method === "cod";

  return (
    <div className="container-luxe py-16 max-w-4xl">
      <div className="text-center">
        <div className="tracked text-xs text-gold">{paid ? "Thank you" : "Awaiting payment"}</div>
        <h1 className="font-display text-4xl md:text-6xl mt-4">Order Confirmed</h1>
        <p className="text-muted-foreground mt-4 text-sm">
          Order <span className="text-foreground">{order.order_number}</span> ·{" "}
          {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>
        <p className="text-muted-foreground mt-2 text-sm">
          A confirmation has been sent to {order.email}.
        </p>
      </div>

      <div className="mt-12 grid md:grid-cols-[1fr_320px] gap-10">
        <section className="divide-y divide-border border-t border-border">
          {items.map((it) => (
            <div key={it.id} className="flex gap-4 py-5">
              {it.image ? <img src={it.image} alt={it.product_name} className="w-20 aspect-[4/5] object-cover" /> : null}
              <div className="flex-1">
                <div className="font-medium text-sm">{it.product_name}</div>
                <div className="text-xs text-muted-foreground mt-1">{it.color} · Size {it.size} · × {it.qty}</div>
              </div>
              <div className="text-sm">{formatINR(Number(it.line_total))}</div>
            </div>
          ))}
        </section>

        <aside className="bg-card p-8 h-fit space-y-8">
          <div>
            <h3 className="font-display text-xl mb-4">Summary</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(Number(order.subtotal))}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>{Number(order.shipping) ? formatINR(Number(order.shipping)) : "Free"}</dd></div>
              <div className="flex justify-between text-muted-foreground"><dt>GST</dt><dd>{formatINR(Number(order.gst))}</dd></div>
              <div className="flex justify-between pt-3 border-t border-border font-display text-lg"><dt>Total</dt><dd>{formatINR(Number(order.total))}</dd></div>
            </dl>
            <div className="mt-4 text-xs text-muted-foreground">
              {order.payment_method === "cod" ? "Cash on Delivery" : "Paid via Razorpay"} · Status{" "}
              <span className="text-gold uppercase tracked">{order.status}</span>
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl mb-4">Progress</h3>
            <OrderTimeline order={order as any} />
          </div>

          <div>
            <h3 className="font-display text-xl mb-4">Shipping</h3>
            <ShippingDetails order={order as any} />
          </div>

          <div>
            <h3 className="font-display text-xl mb-4">Shipping to</h3>
            <address className="not-italic text-sm text-muted-foreground leading-relaxed">
              {order.ship_first_name} {order.ship_last_name}<br />
              {order.ship_address}{order.ship_apartment ? `, ${order.ship_apartment}` : ""}<br />
              {order.ship_city}, {order.ship_state} {order.ship_pincode}<br />
              {order.ship_country}<br />
              {order.phone}
            </address>
          </div>

          <div className="flex flex-col gap-3">
            <Link to="/account" className="text-center bg-foreground text-background py-3 tracked hover:bg-gold hover:text-gold-foreground transition">View Account</Link>
            <Link to="/shop" className="text-center border border-gold text-gold py-3 tracked hover:bg-gold hover:text-gold-foreground transition">Continue Shopping</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
