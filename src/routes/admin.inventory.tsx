import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listAdminProducts, adjustStock } from "@/lib/admin.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/inventory")({
  component: AdminInventory,
});

function AdminInventory() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listAdminProducts);
  const save = useServerFn(adjustStock);
  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: () => fetchList() });
  const [tab, setTab] = useState<"all" | "low" | "out">("all");
  const [drafts, setDrafts] = useState<Record<string, number>>({});

  const rows = useMemo(() => {
    const all = (data ?? []) as any[];
    if (tab === "low") return all.filter((p) => p.stock > 0 && p.stock <= 5);
    if (tab === "out") return all.filter((p) => p.stock === 0);
    return all;
  }, [data, tab]);

  const m = useMutation({
    mutationFn: (v: { id: string; stock: number }) => save({ data: v }),
    onSuccess: (_r, v) => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      setDrafts((d) => { const n = { ...d }; delete n[v.id]; return n; });
      toast.success("Stock updated");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Inventory</h1>
      <p className="text-muted-foreground mb-8">Adjust stock across the atelier.</p>

      <div className="flex gap-2 mb-4 text-xs tracked">
        {[["all", "All"], ["low", "Low (≤5)"], ["out", "Out of stock"]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k as any)} className={`px-3 py-1.5 border ${tab === k ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"}`}>{l}</button>
        ))}
      </div>

      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs tracked text-foreground/60 text-left bg-muted/20">
              <tr><th className="p-3">Piece</th><th>Category</th><th>Current</th><th>New</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const draft = drafts[p.id];
                const val = draft ?? p.stock;
                const dirty = draft != null && draft !== p.stock;
                return (
                  <tr key={p.id} className="border-t border-border/40">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="w-10 h-12 object-cover" />}
                        <div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.slug}</div></div>
                      </div>
                    </td>
                    <td className="capitalize">{p.category}</td>
                    <td className={p.stock === 0 ? "text-destructive" : p.stock <= 5 ? "text-gold" : ""}>{p.stock}</td>
                    <td>
                      <input
                        type="number"
                        value={val}
                        onChange={(e) => setDrafts((d) => ({ ...d, [p.id]: Math.max(0, Number(e.target.value)) }))}
                        className="w-20 bg-background border border-border px-2 py-1"
                      />
                    </td>
                    <td className="text-right pr-3">
                      <button
                        disabled={!dirty || m.isPending}
                        onClick={() => m.mutate({ id: p.id, stock: val })}
                        className="text-xs tracked gold-underline disabled:opacity-30"
                      >Save</button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground text-sm">Nothing here.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
