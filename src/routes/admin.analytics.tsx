import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAdminAnalytics } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/analytics")({
  component: AdminAnalytics,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function AdminAnalytics() {
  const fetchA = useServerFn(getAdminAnalytics);
  const { data, isLoading } = useQuery({ queryKey: ["admin-analytics"], queryFn: () => fetchA() });

  if (isLoading || !data) return <p className="text-sm text-muted-foreground">Loading…</p>;

  const max = Math.max(1, ...data.days.map((d) => d.revenue));

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Analytics</h1>
      <p className="text-muted-foreground mb-8">Revenue, orders, and top pieces.</p>

      <div className="grid md:grid-cols-4 gap-4 mb-10">
        <Stat label="Revenue" value={INR.format(data.totalRevenue)} />
        <Stat label="Orders" value={String(data.totalOrders)} />
        <Stat label="Customers" value={String(data.uniqueCustomers)} />
        <Stat label="Products live" value={`${data.activeProducts}/${data.totalProducts}`} />
      </div>

      <div className="border border-border p-6 mb-10">
        <h2 className="font-display text-xl mb-4">Revenue — last 30 days</h2>
        <div className="flex items-end gap-1 h-48">
          {data.days.map((d) => (
            <div key={d.date} className="flex-1 group relative">
              <div className="bg-gold/30 group-hover:bg-gold transition-colors" style={{ height: `${(d.revenue / max) * 100}%` }} />
              <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap bg-background border border-border px-2 py-1">
                {d.date.slice(5)} · {INR.format(d.revenue)}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground mt-2">
          <span>{data.days[0]?.date}</span><span>{data.days[data.days.length - 1]?.date}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="border border-border p-6">
          <h2 className="font-display text-xl mb-4">Orders by status</h2>
          <ul className="space-y-2 text-sm">
            {Object.entries(data.statusCounts).length === 0 && <li className="text-muted-foreground">No data.</li>}
            {Object.entries(data.statusCounts).map(([s, n]) => (
              <li key={s} className="flex items-center gap-3">
                <span className="capitalize w-24">{s}</span>
                <div className="flex-1 h-1.5 bg-muted/30">
                  <div className="h-full bg-gold" style={{ width: `${(n / data.totalOrders) * 100}%` }} />
                </div>
                <span className="tracked text-xs text-foreground/60 w-10 text-right">{n}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-border p-6">
          <h2 className="font-display text-xl mb-4">Top pieces</h2>
          {data.topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales yet.</p>
          ) : (
            <ol className="space-y-2 text-sm">
              {data.topProducts.map((p, i) => (
                <li key={p.slug} className="flex justify-between border-b border-border/40 py-2">
                  <span><span className="text-foreground/40 mr-2">{String(i + 1).padStart(2, "0")}</span>{p.name}</span>
                  <span className="text-muted-foreground">{p.qty} · {INR.format(p.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border p-6">
      <div className="tracked text-foreground/60 text-xs">{label}</div>
      <div className="font-display text-3xl mt-2">{value}</div>
    </div>
  );
}
