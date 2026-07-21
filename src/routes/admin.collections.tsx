import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { listAdminProducts } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/collections")({
  component: AdminCollections,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function AdminCollections() {
  const fetchList = useServerFn(listAdminProducts);
  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: () => fetchList() });

  const groups = useMemo(() => {
    const rows = (data ?? []) as any[];
    const byCategory = new Map<string, any[]>();
    for (const p of rows) {
      const arr = byCategory.get(p.category) ?? [];
      arr.push(p);
      byCategory.set(p.category, arr);
    }
    const virtual = [
      { key: "featured", label: "Featured", filter: (p: any) => p.featured },
      { key: "new", label: "New Arrivals", filter: (p: any) => p.is_new },
      { key: "sale", label: "Sale", filter: (p: any) => p.is_sale },
      { key: "bestsellers", label: "Bestsellers", filter: (p: any) => p.is_bestseller },
    ].map((v) => ({ ...v, items: rows.filter(v.filter) }));

    return { byCategory: Array.from(byCategory.entries()), virtual };
  }, [data]);

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Collections</h1>
      <p className="text-muted-foreground mb-8">Curate the storefront's editorial groupings.</p>

      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <>
          <section className="mb-12">
            <h2 className="font-display text-2xl mb-4">Curated</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {groups.virtual.map((g) => (
                <div key={g.key} className="border border-border p-5">
                  <div className="tracked text-xs text-foreground/60">{g.label}</div>
                  <div className="font-display text-3xl mt-2">{g.items.length}</div>
                  <div className="text-xs text-muted-foreground mt-1">{INR.format(g.items.reduce((s, p) => s + Number(p.price) * p.stock, 0))} inventory value</div>
                  <div className="mt-4 space-y-1 text-xs text-foreground/70 max-h-32 overflow-auto">
                    {g.items.slice(0, 6).map((p) => <div key={p.id} className="truncate">· {p.name}</div>)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-2xl">By category</h2>
              <Link to="/admin/products" className="text-xs tracked gold-underline">Reassign in Products</Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {groups.byCategory.map(([cat, items]) => (
                <div key={cat} className="border border-border p-5">
                  <div className="flex justify-between items-baseline">
                    <div className="tracked text-sm capitalize">{cat}</div>
                    <div className="text-xs text-muted-foreground">{items.length} pieces</div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-foreground/70 max-h-40 overflow-auto">
                    {items.map((p) => (
                      <div key={p.id} className="flex justify-between">
                        <span className="truncate">{p.name}</span>
                        <span className={p.stock === 0 ? "text-destructive" : ""}>{p.stock}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
