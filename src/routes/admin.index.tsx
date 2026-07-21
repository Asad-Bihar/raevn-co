import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAdminAnalytics } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function AdminDashboard() {
  const fetchAnalytics = useServerFn(getAdminAnalytics);
  const { data, isLoading } = useQuery({ queryKey: ["admin-analytics"], queryFn: () => fetchAnalytics() });

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Overview</h1>
      <p className="text-muted-foreground mb-10">A live pulse of the atelier.</p>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : !data ? (
        <p className="text-sm text-muted-foreground">No data yet.</p>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <Stat label="Revenue" value={INR.format(data.totalRevenue)} hint="Lifetime" />
            <Stat label="Orders" value={String(data.totalOrders)} hint="All time" />
            <Stat label="Customers" value={String(data.uniqueCustomers)} hint="With orders" />
            <Stat label="Low Stock" value={String(data.lowStock)} hint="≤ 5 units" tone={data.lowStock > 0 ? "warn" : undefined} />
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-10">
            <div className="border border-border p-6">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-xl">Last 30 days</h2>
                <Link to="/admin/analytics" className="text-xs tracked gold-underline">Details</Link>
              </div>
              <MiniChart days={data.days} />
            </div>
            <div className="border border-border p-6">
              <h2 className="font-display text-xl mb-4">Order status</h2>
              <ul className="space-y-2 text-sm">
                {Object.entries(data.statusCounts).length === 0 && (
                  <li className="text-muted-foreground">No orders yet.</li>
                )}
                {Object.entries(data.statusCounts).map(([s, n]) => (
                  <li key={s} className="flex justify-between py-1 border-b border-border/50">
                    <span className="capitalize">{s}</span>
                    <span className="tracked text-gold">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border border-border p-6">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-xl">Top pieces</h2>
              <Link to="/admin/products" className="text-xs tracked gold-underline">Manage</Link>
            </div>
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sales yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs tracked text-foreground/60 text-left">
                  <tr><th className="py-2">Piece</th><th>Units</th><th className="text-right">Revenue</th></tr>
                </thead>
                <tbody>
                  {data.topProducts.map((p) => (
                    <tr key={p.slug} className="border-t border-border/40">
                      <td className="py-2">{p.name}</td>
                      <td>{p.qty}</td>
                      <td className="text-right">{INR.format(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: "warn" }) {
  return (
    <div className={`border p-6 ${tone === "warn" ? "border-gold/60" : "border-border"}`}>
      <div className="tracked text-foreground/60 text-xs">{label}</div>
      <div className="font-display text-3xl mt-2">{value}</div>
      <div className="text-xs text-muted-foreground mt-2">{hint}</div>
    </div>
  );
}

function MiniChart({ days }: { days: { date: string; revenue: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.revenue));
  return (
    <div className="flex items-end gap-1 h-32">
      {days.map((d) => (
        <div key={d.date} className="flex-1 bg-gold/20 hover:bg-gold/60 transition-colors" style={{ height: `${(d.revenue / max) * 100}%` }} title={`${d.date}: ${INR.format(d.revenue)}`} />
      ))}
    </div>
  );
}
