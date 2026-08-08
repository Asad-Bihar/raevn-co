export type OrderShipping = {
  status: string;
  created_at?: string | null;
  courier_name?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipped_at?: string | null;
  estimated_delivery_date?: string | null;
  delivered_at?: string | null;
};

export const ORDER_FLOW = ["pending", "paid", "processing", "packed", "shipped", "delivered"] as const;

const LABELS: Record<string, string> = {
  pending: "Order Placed",
  paid: "Payment Confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
};

export function trackingHref(o: OrderShipping): string | null {
  if (o.tracking_url) return o.tracking_url;
  if (o.tracking_number) {
    const q = encodeURIComponent(`${o.courier_name ?? ""} ${o.tracking_number} tracking`.trim());
    return `https://www.google.com/search?q=${q}`;
  }
  return null;
}

export function formatDate(v?: string | null) {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function OrderTimeline({ order }: { order: OrderShipping }) {
  const status = order.status;

  if (status === "cancelled" || status === "refunded") {
    return (
      <div className="border border-border p-5">
        <div className="tracked text-xs text-muted-foreground">Status</div>
        <div className="font-display text-2xl mt-1 capitalize text-foreground">{status}</div>
        <p className="text-sm text-muted-foreground mt-2">
          This order was {status}. Contact us if you need help.
        </p>
      </div>
    );
  }

  const current = Math.max(0, ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]));
  const dates: Record<string, string | null> = {
    pending: formatDate(order.created_at),
    shipped: formatDate(order.shipped_at),
    delivered: formatDate(order.delivered_at),
  };

  return (
    <ol className="relative">
      {ORDER_FLOW.map((step, i) => {
        const done = i <= current;
        const isLast = i === ORDER_FLOW.length - 1;
        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden
                className={`absolute left-[5px] top-4 bottom-0 w-px ${i < current ? "bg-gold" : "bg-border"}`}
              />
            )}
            <span
              aria-hidden
              className={`relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border ${
                done ? "bg-gold border-gold" : "bg-background border-border"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className={`text-sm ${done ? "text-foreground" : "text-muted-foreground"}`}>
                {LABELS[step]}
              </div>
              {dates[step] && done ? (
                <div className="text-xs text-muted-foreground mt-0.5">{dates[step]}</div>
              ) : null}
              {step === "shipped" && done && order.estimated_delivery_date && !order.delivered_at ? (
                <div className="text-xs text-gold mt-0.5">
                  Estimated delivery {formatDate(order.estimated_delivery_date)}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ShippingDetails({ order }: { order: OrderShipping }) {
  const href = trackingHref(order);
  const rows: Array<[string, string | null]> = [
    ["Courier", order.courier_name ?? null],
    ["Tracking number", order.tracking_number ?? null],
    ["Shipped on", formatDate(order.shipped_at)],
    ["Estimated delivery", formatDate(order.estimated_delivery_date)],
    ["Delivered on", formatDate(order.delivered_at)],
  ].filter(([, v]) => !!v) as Array<[string, string | null]>;

  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Shipping details will appear here once your order leaves our atelier.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <dl className="space-y-2 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right break-all">{v}</dd>
          </div>
        ))}
      </dl>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="block text-center border border-gold text-gold py-3 tracked hover:bg-gold hover:text-gold-foreground transition"
        >
          Track Shipment
        </a>
      ) : null}
    </div>
  );
}
