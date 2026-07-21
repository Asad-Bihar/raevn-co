import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listCustomers } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function AdminCustomers() {
  const fetchList = useServerFn(listCustomers);
  const { data, isLoading } = useQuery({ queryKey: ["admin-customers"], queryFn: () => fetchList() });
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const rows = (data ?? []) as any[];
    if (!q) return rows;
    const s = q.toLowerCase();
    return rows.filter((c) => c.display_name?.toLowerCase().includes(s) || c.email?.toLowerCase().includes(s) || c.phone?.toLowerCase().includes(s));
  }, [data, q]);

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Customers</h1>
      <p className="text-muted-foreground mb-8">The RAEVN Circle.</p>

      <input
        placeholder="Search name, email, phone…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="w-full mb-4 border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-gold"
      />

      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs tracked text-foreground/60 text-left bg-muted/20">
              <tr>
                <th className="p-3">Customer</th>
                <th>Email</th>
                <th>Orders</th>
                <th>Lifetime</th>
                <th>Joined</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-t border-border/40 hover:bg-muted/10">
                  <td className="p-3">
                    <div className="font-medium">{c.display_name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{c.phone ?? ""}</div>
                  </td>
                  <td className="text-muted-foreground">{c.email ?? "—"}</td>
                  <td>{c.order_count}</td>
                  <td>{INR.format(c.lifetime_spend)}</td>
                  <td className="text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td>
                    {c.roles.includes("admin") ? (
                      <span className="tracked text-xs text-gold">Admin</span>
                    ) : (
                      <span className="tracked text-xs text-muted-foreground">Customer</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-sm">No customers.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
