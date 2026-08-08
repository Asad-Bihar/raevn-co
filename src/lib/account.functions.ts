import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const getAccountData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;

    const [profileRes, ordersRes, addressesRes, wishlistRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase
        .from("orders")
        .select(
          "id,order_number,status,total,payment_method,created_at,courier_name,tracking_number,tracking_url,shipped_at,estimated_delivery_date,delivered_at",
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(25),
      supabase
        .from("addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("wishlist_items")
        .select("id,product_id,created_at,products(id,slug,name,price,images)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ]);

    if (profileRes.error) throw new Error(profileRes.error.message);
    if (ordersRes.error) throw new Error(ordersRes.error.message);
    if (addressesRes.error) throw new Error(addressesRes.error.message);
    if (wishlistRes.error) throw new Error(wishlistRes.error.message);

    const orders = ordersRes.data ?? [];
    const lifetimeSpend = orders
      .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
      .reduce((n, o) => n + Number(o.total), 0);

    return {
      userId,
      email: (context.claims as { email?: string })?.email ?? null,
      profile: profileRes.data,
      orders,
      addresses: addressesRes.data ?? [],
      wishlist: wishlistRes.data ?? [],
      lifetimeSpend,
    };
  });

const profileSchema = z.object({
  first_name: z.string().trim().max(80).optional().nullable(),
  last_name: z.string().trim().max(80).optional().nullable(),
  phone: z.string().trim().max(20).optional().nullable(),
  avatar_url: z.string().trim().max(400).optional().nullable(),
});

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => profileSchema.parse(data))
  .handler(async ({ data, context }) => {
    const first = data.first_name?.trim() || null;
    const last = data.last_name?.trim() || null;
    const displayName = [first, last].filter(Boolean).join(" ") || null;

    const patch = {
      first_name: first,
      last_name: last,
      phone: data.phone?.trim() || null,
      ...(displayName ? { display_name: displayName } : {}),
      ...(data.avatar_url !== undefined ? { avatar_url: data.avatar_url?.trim() || null } : {}),
    };


    const { data: row, error } = await context.supabase
      .from("profiles")
      .update(patch)
      .eq("id", context.userId)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { profile: row };
  });

const addressSchema = z.object({
  id: z.string().uuid().optional().nullable(),
  label: z.string().trim().min(1).max(40).default("Home"),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(20),
  address: z.string().trim().min(3).max(300),
  apartment: z.string().trim().max(200).optional().nullable(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  pincode: z.string().trim().min(4).max(12),
  country: z.string().trim().min(1).max(80).default("India"),
  is_default: z.boolean().default(false),
});

export const saveMyAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => addressSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { id, ...rest } = data;
    const payload = {
      ...rest,
      apartment: rest.apartment?.trim() || null,
      user_id: userId,
    };

    if (payload.is_default) {
      const clear = supabase.from("addresses").update({ is_default: false }).eq("user_id", userId);
      const { error: clearErr } = id ? await clear.neq("id", id) : await clear;
      if (clearErr) throw new Error(clearErr.message);
    }

    if (id) {
      const { error } = await supabase.from("addresses").update(payload).eq("id", id).eq("user_id", userId);
      if (error) throw new Error(error.message);
      return { ok: true as const, id };
    }

    const { data: row, error } = await supabase.from("addresses").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return { ok: true as const, id: row.id as string };
  });

export const deleteMyAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("addresses")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const setDefaultAddress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error: clearErr } = await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", userId)
      .neq("id", data.id);
    if (clearErr) throw new Error(clearErr.message);
    const { error } = await supabase
      .from("addresses")
      .update({ is_default: true })
      .eq("id", data.id)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const removeWishlistItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ product_id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("wishlist_items")
      .delete()
      .eq("user_id", context.userId)
      .eq("product_id", data.product_id);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
