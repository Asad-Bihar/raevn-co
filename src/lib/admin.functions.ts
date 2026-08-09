import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

export const getMyAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { isAdmin: Boolean(data), userId: context.userId };
  });

// ============ PRODUCTS ============

export const listAdminProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

type ProductInput = {
  id?: string;
  slug: string;
  name: string;
  description?: string;
  price: number;
  compare_at_price?: number | null;
  category: string;
  gender: string;
  images: string[];
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  stock: number;
  fabric?: string;
  care?: string;
  featured?: boolean;
  active?: boolean;
  is_new?: boolean;
  is_sale?: boolean;
  is_bestseller?: boolean;
};

export const upsertProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ProductInput) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const payload = {
      slug: data.slug,
      name: data.name,
      description: data.description ?? "",
      price: data.price,
      compare_at_price: data.compare_at_price ?? null,
      category: data.category,
      gender: data.gender,
      images: data.images,
      sizes: data.sizes,
      colors: data.colors,
      stock: data.stock,
      fabric: data.fabric ?? null,
      care: data.care ?? null,
      featured: !!data.featured,
      active: data.active ?? true,
      is_new: !!data.is_new,
      is_sale: !!data.is_sale,
      is_bestseller: !!data.is_bestseller,
    };
    const q = data.id
      ? context.supabase.from("products").update(payload).eq("id", data.id).select().single()
      : context.supabase.from("products").insert(payload).select().single();
    const { data: row, error } = await q;
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adjustStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; stock: number }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("products")
      .update({ stock: data.stock })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ ORDERS ============

export const listAdminOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getAdminOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const [{ data: order, error: e1 }, { data: items, error: e2 }] = await Promise.all([
      context.supabase.from("orders").select("*").eq("id", data.id).maybeSingle(),
      context.supabase.from("order_items").select("*").eq("order_id", data.id),
    ]);
    if (e1) throw new Error(e1.message);
    if (e2) throw new Error(e2.message);
    return { order, items: items ?? [] };
  });

export type AdminOrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: AdminOrderStatus }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const patch: { status: AdminOrderStatus; shipped_at?: string; delivered_at?: string } = {
      status: data.status,
    };
    if (data.status === "shipped") patch.shipped_at = new Date().toISOString();
    if (data.status === "delivered") patch.delivered_at = new Date().toISOString();
    const { error } = await context.supabase
      .from("orders")
      .update(patch)
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export type ShippingInput = {
  id: string;
  courier_name?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  shipped_at?: string | null;
  estimated_delivery_date?: string | null;
  delivered_at?: string | null;
  admin_notes?: string | null;
};

const nn = (v?: string | null) => {
  const s = (v ?? "").trim();
  return s === "" ? null : s;
};

export const updateOrderShipping = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: ShippingInput) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("orders")
      .update({
        courier_name: nn(data.courier_name),
        tracking_number: nn(data.tracking_number),
        tracking_url: nn(data.tracking_url),
        shipped_at: nn(data.shipped_at),
        estimated_delivery_date: nn(data.estimated_delivery_date),
        delivered_at: nn(data.delivered_at),
        admin_notes: nn(data.admin_notes),
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============ CUSTOMERS ============

export const listCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: profiles, error: pErr } = await supabaseAdmin
      .from("profiles")
      .select("id, display_name, phone, created_at")
      .order("created_at", { ascending: false });
    if (pErr) throw new Error(pErr.message);

    const { data: orders, error: oErr } = await supabaseAdmin
      .from("orders")
      .select("user_id, total, email");
    if (oErr) throw new Error(oErr.message);

    const { data: roles, error: rErr } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role");
    if (rErr) throw new Error(rErr.message);

    const spendMap = new Map<string, { count: number; total: number; email: string | null }>();
    for (const o of orders ?? []) {
      const existing = spendMap.get(o.user_id) ?? { count: 0, total: 0, email: null };
      existing.count += 1;
      existing.total += Number(o.total);
      existing.email = existing.email ?? o.email ?? null;
      spendMap.set(o.user_id, existing);
    }
    const roleMap = new Map<string, string[]>();
    for (const r of roles ?? []) {
      const arr = roleMap.get(r.user_id) ?? [];
      arr.push(r.role);
      roleMap.set(r.user_id, arr);
    }

    // Attach emails from auth.users for those without orders
    const { data: authList } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    const emailMap = new Map<string, string>();
    for (const u of authList?.users ?? []) if (u.email) emailMap.set(u.id, u.email);

    return (profiles ?? []).map((p) => {
      const s = spendMap.get(p.id);
      return {
        id: p.id,
        display_name: p.display_name,
        phone: p.phone,
        created_at: p.created_at,
        email: emailMap.get(p.id) ?? s?.email ?? null,
        order_count: s?.count ?? 0,
        lifetime_spend: s?.total ?? 0,
        roles: roleMap.get(p.id) ?? [],
      };
    });
  });

// ============ ANALYTICS ============

export const getAdminAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);

    const { data: orders, error: oErr } = await context.supabase
      .from("orders")
      .select("id, total, status, created_at, user_id")
      .order("created_at", { ascending: false });
    if (oErr) throw new Error(oErr.message);

    const { data: items, error: iErr } = await context.supabase
      .from("order_items")
      .select("product_name, product_slug, qty, line_total");
    if (iErr) throw new Error(iErr.message);

    const { data: products, error: pErr } = await context.supabase
      .from("products")
      .select("id, stock, active");
    if (pErr) throw new Error(pErr.message);

    const now = new Date();
    const days: { date: string; revenue: number; orders: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push({ date: d.toISOString().slice(0, 10), revenue: 0, orders: 0 });
    }
    const idx = new Map(days.map((d, i) => [d.date, i]));
    let totalRevenue = 0;
    const statusCounts: Record<string, number> = {};
    for (const o of orders ?? []) {
      const key = new Date(o.created_at).toISOString().slice(0, 10);
      const i = idx.get(key);
      if (i != null) {
        days[i].revenue += Number(o.total);
        days[i].orders += 1;
      }
      totalRevenue += Number(o.total);
      statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
    }

    const topMap = new Map<string, { name: string; slug: string; qty: number; revenue: number }>();
    for (const it of items ?? []) {
      const k = it.product_slug;
      const cur = topMap.get(k) ?? { name: it.product_name, slug: it.product_slug, qty: 0, revenue: 0 };
      cur.qty += it.qty;
      cur.revenue += Number(it.line_total);
      topMap.set(k, cur);
    }
    const topProducts = Array.from(topMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 8);

    return {
      totalRevenue,
      totalOrders: orders?.length ?? 0,
      totalProducts: products?.length ?? 0,
      activeProducts: (products ?? []).filter((p: any) => p.active).length,
      lowStock: (products ?? []).filter((p: any) => p.stock <= 5 && p.active).length,
      uniqueCustomers: new Set((orders ?? []).map((o: any) => o.user_id)).size,
      statusCounts,
      days,
      topProducts,
    };
  });

// ============ REVIEWS ============

export type AdminReviewStatus = "pending" | "approved" | "rejected";

export const listAdminReviews = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("reviews")
      .select("*, products(name, slug)")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);

    const rows = (data ?? []) as any[];
    const paths = rows.flatMap((r) => (r.images ?? []) as string[]);
    let signed: Record<string, string> = {};
    if (paths.length) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: urls } = await supabaseAdmin.storage
        .from("review-images")
        .createSignedUrls(paths, 60 * 60);
      signed = Object.fromEntries(
        (urls ?? []).filter((u: any) => u.signedUrl && u.path).map((u: any) => [u.path, u.signedUrl]),
      );
    }
    return rows.map((r) => ({
      ...r,
      image_urls: ((r.images ?? []) as string[]).map((p) => signed[p]).filter(Boolean),
    }));
  });

export const setReviewStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: AdminReviewStatus; admin_note?: string | null }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase
      .from("reviews")
      .update({ status: data.status, admin_note: nn(data.admin_note) })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { error } = await context.supabase.from("reviews").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
