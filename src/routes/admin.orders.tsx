import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { listAdminOrders, getAdminOrder, updateOrderStatus, updateOrderShipping } from "@/lib/admin.functions";
import type { AdminOrderStatus } from "@/lib/admin.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const STATUSES = ["pending", "paid", "processing", "packed", "shipped", "delivered", "cancelled", "refunded"] as const;

function AdminOrders() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listAdminOrders);
  const fetchDetail = useServerFn(getAdminOrder);
  const setStatus = useServerFn(updateOrderStatus);

  const { data, isLoading } = useQuery({ queryKey: ["admin-orders"], queryFn: () => fetchList() });
  const [status, setStatusFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const rows = (data ?? []) as any[];
    return status === "all" ? rows : rows.filter((o) => o.status === status);
  }, [data, status]);

  const detailQ = useQuery({
    queryKey: ["admin-order", openId],
    queryFn: () => fetchDetail({ data: { id: openId! } }),
    enabled: !!openId,
  });

  const statusM = useMutation({
    mutationFn: (v: { id: string; status: AdminOrderStatus }) => setStatus({ data: v }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-order"] });
      toast.success("Status updated");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Orders</h1>
      <p className="text-muted-foreground mb-8">Fulfilment queue.</p>

      <div className="flex flex-wrap gap-2 mb-4 text-xs tracked">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 border ${status === s ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"}`}>
            {s}
          </button>
        ))}
      </div>

      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : (
        <div className="border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs tracked text-foreground/60 text-left bg-muted/20">
              <tr><th className="p-3">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id} className="border-t border-border/40 hover:bg-muted/10">
                  <td className="p-3 font-medium">{o.order_number}</td>
                  <td className="text-muted-foreground">{o.ship_first_name} {o.ship_last_name}<div className="text-xs">{o.email}</div></td>
                  <td className="text-muted-foreground">{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>{INR.format(Number(o.total))}</td>
                  <td>
                    <select value={o.status} onChange={(e) => statusM.mutate({ id: o.id, status: e.target.value as AdminOrderStatus })} className="bg-background border border-border px-2 py-1 text-xs capitalize">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="text-right pr-3">
                    <button onClick={() => setOpenId(o.id)} className="text-xs tracked gold-underline">View</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground text-sm">No orders.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {openId && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-start justify-center p-6 overflow-y-auto" onClick={() => setOpenId(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-background border border-border max-w-2xl w-full my-8 p-8">
            <div className="flex justify-between items-baseline mb-6">
              <h2 className="font-display text-2xl">Order details</h2>
              <button onClick={() => setOpenId(null)} className="text-xs tracked text-muted-foreground hover:text-gold">Close</button>
            </div>
            {detailQ.isLoading || !detailQ.data ? <p className="text-sm text-muted-foreground">Loading…</p> : (
              <div className="space-y-6 text-sm">
                <div>
                  <div className="tracked text-xs text-foreground/60">Order</div>
                  <div className="font-medium">{detailQ.data.order?.order_number}</div>
                  <div className="text-xs text-muted-foreground">{detailQ.data.order?.created_at ? new Date(detailQ.data.order.created_at).toLocaleString() : ""}</div>
                </div>
                <div>
                  <div className="tracked text-xs text-foreground/60 mb-1">Ship to</div>
                  <div>{detailQ.data.order?.ship_first_name} {detailQ.data.order?.ship_last_name}</div>
                  <div className="text-muted-foreground">{detailQ.data.order?.ship_address}{detailQ.data.order?.ship_apartment ? `, ${detailQ.data.order.ship_apartment}` : ""}</div>
                  <div className="text-muted-foreground">{detailQ.data.order?.ship_city}, {detailQ.data.order?.ship_state} {detailQ.data.order?.ship_pincode}</div>
                  <div className="text-muted-foreground">{detailQ.data.order?.ship_country} · {detailQ.data.order?.phone}</div>
                </div>
                <div>
                  <div className="tracked text-xs text-foreground/60 mb-2">Items</div>
                  <div className="border border-border divide-y divide-border">
                    {detailQ.data.items.map((it: any) => (
                      <div key={it.id} className="p-3 flex justify-between">
                        <div>{it.product_name} <span className="text-muted-foreground text-xs">· {it.size} / {it.color} × {it.qty}</span></div>
                        <div>{INR.format(Number(it.line_total))}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border-t border-border pt-4 space-y-1">
                  <Row2 l="Subtotal" v={INR.format(Number(detailQ.data.order?.subtotal))} />
                  <Row2 l="Shipping" v={INR.format(Number(detailQ.data.order?.shipping))} />
                  <Row2 l="GST" v={INR.format(Number(detailQ.data.order?.gst))} />
                  <Row2 l="Total" v={INR.format(Number(detailQ.data.order?.total))} bold />
                  <Row2 l="Payment" v={`${detailQ.data.order?.payment_method}${detailQ.data.order?.razorpay_payment_id ? ` · ${detailQ.data.order.razorpay_payment_id}` : ""}`} />
                </div>
                {detailQ.data.order ? <ShippingEditor order={detailQ.data.order} /> : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row2({ l, v, bold }: { l: string; v: string; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-medium" : "text-muted-foreground"}`}>
      <span>{l}</span><span>{v}</span>
    </div>
  );
}

function toDateInput(v: string | null | undefined) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function ShippingEditor({ order }: { order: any }) {
  const qc = useQueryClient();
  const save = useServerFn(updateOrderShipping);
  const [form, setForm] = useState({
    courier_name: order.courier_name ?? "",
    tracking_number: order.tracking_number ?? "",
    tracking_url: order.tracking_url ?? "",
    shipped_at: toDateInput(order.shipped_at),
    estimated_delivery_date: order.estimated_delivery_date ?? "",
    delivered_at: toDateInput(order.delivered_at),
    admin_notes: order.admin_notes ?? "",
  });

  useEffect(() => {
    setForm({
      courier_name: order.courier_name ?? "",
      tracking_number: order.tracking_number ?? "",
      tracking_url: order.tracking_url ?? "",
      shipped_at: toDateInput(order.shipped_at),
      estimated_delivery_date: order.estimated_delivery_date ?? "",
      delivered_at: toDateInput(order.delivered_at),
      admin_notes: order.admin_notes ?? "",
    });
  }, [order.id, order.courier_name, order.tracking_number, order.tracking_url, order.shipped_at, order.estimated_delivery_date, order.delivered_at, order.admin_notes]);

  const m = useMutation({
    mutationFn: () =>
      save({
        data: {
          id: order.id,
          courier_name: form.courier_name,
          tracking_number: form.tracking_number,
          tracking_url: form.tracking_url,
          shipped_at: form.shipped_at ? new Date(`${form.shipped_at}T00:00:00`).toISOString() : null,
          estimated_delivery_date: form.estimated_delivery_date || null,
          delivered_at: form.delivered_at ? new Date(`${form.delivered_at}T00:00:00`).toISOString() : null,
          admin_notes: form.admin_notes,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["admin-order"] });
      toast.success("Shipping details saved");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed to save"),
  });

  const field = "w-full bg-background border border-border px-3 py-2 text-sm";

  return (
    <form
      className="border-t border-border pt-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
    >
      <div className="tracked text-xs text-foreground/60">Shipping & tracking</div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="space-y-1 block">
          <span className="text-xs text-muted-foreground">Courier / partner</span>
          <input className={field} value={form.courier_name} onChange={(e) => setForm({ ...form, courier_name: e.target.value })} placeholder="Bluedart, Delhivery…" />
        </label>
        <label className="space-y-1 block">
          <span className="text-xs text-muted-foreground">Tracking number</span>
          <input className={field} value={form.tracking_number} onChange={(e) => setForm({ ...form, tracking_number: e.target.value })} />
        </label>
        <label className="space-y-1 block sm:col-span-2">
          <span className="text-xs text-muted-foreground">Tracking URL (optional)</span>
          <input className={field} value={form.tracking_url} onChange={(e) => setForm({ ...form, tracking_url: e.target.value })} placeholder="https://…" />
        </label>
        <label className="space-y-1 block">
          <span className="text-xs text-muted-foreground">Shipping date</span>
          <input type="date" className={field} value={form.shipped_at} onChange={(e) => setForm({ ...form, shipped_at: e.target.value })} />
        </label>
        <label className="space-y-1 block">
          <span className="text-xs text-muted-foreground">Estimated delivery</span>
          <input type="date" className={field} value={form.estimated_delivery_date} onChange={(e) => setForm({ ...form, estimated_delivery_date: e.target.value })} />
        </label>
        <label className="space-y-1 block">
          <span className="text-xs text-muted-foreground">Delivery date</span>
          <input type="date" className={field} value={form.delivered_at} onChange={(e) => setForm({ ...form, delivered_at: e.target.value })} />
        </label>
      </div>
      <label className="space-y-1 block">
        <span className="text-xs text-muted-foreground">Internal notes (not visible to customer)</span>
        <textarea rows={3} className={field} value={form.admin_notes} onChange={(e) => setForm({ ...form, admin_notes: e.target.value })} />
      </label>
      <button type="submit" disabled={m.isPending} className="tracked text-xs border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-gold-foreground transition disabled:opacity-50">
        {m.isPending ? "Saving…" : "Save shipping details"}
      </button>
    </form>
  );
}
