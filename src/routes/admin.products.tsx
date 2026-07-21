import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listAdminProducts, upsertProduct, deleteProduct } from "@/lib/admin.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

type Row = any;

function AdminProducts() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listAdminProducts);
  const upsert = useServerFn(upsertProduct);
  const remove = useServerFn(deleteProduct);

  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: () => fetchList() });
  const [editing, setEditing] = useState<Row | null>(null);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const rows = (data ?? []) as Row[];
    if (!q) return rows;
    const s = q.toLowerCase();
    return rows.filter((r) => r.name?.toLowerCase().includes(s) || r.slug?.toLowerCase().includes(s) || r.category?.toLowerCase().includes(s));
  }, [data, q]);

  const saveM = useMutation({
    mutationFn: (v: any) => upsert({ data: v }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product saved");
      setEditing(null);
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to save"),
  });
  const delM = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Deleted");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl md:text-5xl mb-2">Products</h1>
          <p className="text-muted-foreground">Manage the catalogue.</p>
        </div>
        <button className="btn-luxe" onClick={() => setEditing(blankProduct())}>+ New Piece</button>
      </div>

      <input
        placeholder="Search by name, slug, category…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="w-full mb-4 border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:border-gold"
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs tracked text-foreground/60 text-left bg-muted/20">
              <tr>
                <th className="p-3">Piece</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-t border-border/40 hover:bg-muted/10">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {p.images?.[0] && <img src={p.images[0]} alt="" className="w-10 h-12 object-cover" />}
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-muted-foreground">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="capitalize">{p.category}</td>
                  <td>{INR.format(p.price)}</td>
                  <td className={p.stock <= 5 ? "text-gold" : ""}>{p.stock}</td>
                  <td>
                    <span className={`tracked text-xs ${p.active ? "text-gold" : "text-muted-foreground"}`}>{p.active ? "Live" : "Draft"}</span>
                  </td>
                  <td className="text-right pr-3 space-x-3">
                    <button onClick={() => setEditing(p)} className="text-xs tracked gold-underline">Edit</button>
                    <button
                      onClick={() => confirm(`Delete "${p.name}"?`) && delM.mutate(p.id)}
                      className="text-xs tracked text-muted-foreground hover:text-destructive"
                    >Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-sm">No products.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <ProductEditor
          value={editing}
          onCancel={() => setEditing(null)}
          onSave={(v) => saveM.mutate(v)}
          saving={saveM.isPending}
        />
      )}
    </div>
  );
}

function blankProduct(): Row {
  return {
    slug: "",
    name: "",
    description: "",
    price: 0,
    compare_at_price: null,
    category: "tshirts",
    gender: "unisex",
    images: [],
    sizes: ["S", "M", "L", "XL"],
    colors: [{ name: "Onyx", hex: "#0a0a0a" }],
    stock: 0,
    fabric: "",
    care: "",
    featured: false,
    active: true,
    is_new: false,
    is_sale: false,
    is_bestseller: false,
  };
}

function ProductEditor({ value, onCancel, onSave, saving }: { value: Row; onCancel: () => void; onSave: (v: any) => void; saving: boolean }) {
  const [f, setF] = useState<Row>(value);
  const set = (k: string, v: any) => setF((p: Row) => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-start justify-center p-6 overflow-y-auto">
      <div className="bg-background border border-border max-w-3xl w-full my-8 p-8">
        <div className="flex justify-between items-baseline mb-6">
          <h2 className="font-display text-2xl">{value.id ? "Edit Piece" : "New Piece"}</h2>
          <button onClick={onCancel} className="text-xs tracked text-muted-foreground hover:text-gold">Close</button>
        </div>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <Field label="Name"><input value={f.name} onChange={(e) => set("name", e.target.value)} className={inp} /></Field>
          <Field label="Slug"><input value={f.slug} onChange={(e) => set("slug", e.target.value)} className={inp} /></Field>
          <Field label="Price (₹)"><input type="number" value={f.price} onChange={(e) => set("price", Number(e.target.value))} className={inp} /></Field>
          <Field label="Compare-at (₹)"><input type="number" value={f.compare_at_price ?? ""} onChange={(e) => set("compare_at_price", e.target.value === "" ? null : Number(e.target.value))} className={inp} /></Field>
          <Field label="Category">
            <select value={f.category} onChange={(e) => set("category", e.target.value)} className={inp}>
              {["tshirts", "hoodies", "oversized", "cargo", "accessories", "outerwear"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Gender">
            <select value={f.gender} onChange={(e) => set("gender", e.target.value)} className={inp}>
              {["unisex", "men", "women"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Stock"><input type="number" value={f.stock} onChange={(e) => set("stock", Number(e.target.value))} className={inp} /></Field>
          <Field label="Sizes (comma)"><input value={f.sizes.join(",")} onChange={(e) => set("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} className={inp} /></Field>
          <Field label="Images (comma URLs)" wide>
            <textarea value={f.images.join(",")} onChange={(e) => set("images", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} className={`${inp} h-20`} />
          </Field>
          <Field label="Colors JSON [{name,hex}]" wide>
            <textarea value={JSON.stringify(f.colors)} onChange={(e) => { try { set("colors", JSON.parse(e.target.value)); } catch {} }} className={`${inp} h-16 font-mono text-xs`} />
          </Field>
          <Field label="Fabric" wide><input value={f.fabric ?? ""} onChange={(e) => set("fabric", e.target.value)} className={inp} /></Field>
          <Field label="Care" wide><input value={f.care ?? ""} onChange={(e) => set("care", e.target.value)} className={inp} /></Field>
          <Field label="Description" wide><textarea value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} className={`${inp} h-24`} /></Field>

          <div className="md:col-span-2 flex flex-wrap gap-4 text-xs tracked">
            {[
              ["active", "Live"],
              ["featured", "Featured"],
              ["is_new", "New"],
              ["is_sale", "Sale"],
              ["is_bestseller", "Bestseller"],
            ].map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} />
                {l}
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button onClick={onCancel} className="text-sm tracked text-muted-foreground hover:text-gold px-6 py-3">Cancel</button>
          <button disabled={saving} onClick={() => onSave(f)} className="btn-luxe disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}

const inp = "w-full border border-border bg-background px-3 py-2 focus:outline-none focus:border-gold";
function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "md:col-span-2" : ""}`}>
      <span className="tracked text-xs text-foreground/60 block mb-1">{label}</span>
      {children}
    </label>
  );
}
