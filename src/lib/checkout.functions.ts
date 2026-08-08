import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const lineSchema = z.object({
  product_id: z.string().uuid(),
  size: z.string().max(20).default(""),
  color: z.string().max(60).default(""),
  qty: z.number().int().min(1).max(20),
});

const checkoutSchema = z.object({
  items: z.array(lineSchema).min(1).max(50),
  email: z.string().email().max(200),
  phone: z.string().min(6).max(20),
  ship_first_name: z.string().min(1).max(80),
  ship_last_name: z.string().min(1).max(80),
  ship_address: z.string().min(3).max(300),
  ship_apartment: z.string().max(200).optional().nullable(),
  ship_city: z.string().min(1).max(80),
  ship_state: z.string().min(1).max(80),
  ship_pincode: z.string().min(4).max(12),
  ship_country: z.string().min(1).max(80).default("India"),
  notes: z.string().max(1000).optional().nullable(),
  payment_method: z.enum(["razorpay", "cod"]),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

const COD_FEE = 49;

export const createCheckoutOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => checkoutSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const ids = [...new Set(data.items.map((i) => i.product_id))];
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("id,name,slug,price,images,stock,active")
      .in("id", ids);
    if (prodErr) throw new Error(prodErr.message);

    const byId = new Map((products ?? []).map((p: any) => [p.id, p]));

    // Server-authoritative pricing + stock preflight
    let subtotal = 0;
    const lines = data.items.map((i) => {
      const p = byId.get(i.product_id);
      if (!p || !p.active) throw new Error("A product in your bag is no longer available.");
      if (p.stock < i.qty) throw new Error(`Only ${p.stock} left of ${p.name}.`);
      const unit = Number(p.price);
      const lineTotal = unit * i.qty;
      subtotal += lineTotal;
      return {
        product_id: p.id,
        product_name: p.name,
        product_slug: p.slug,
        image: Array.isArray(p.images) ? (p.images[0] ?? null) : null,
        size: i.size,
        color: i.color,
        qty: i.qty,
        unit_price: unit,
        line_total: lineTotal,
      };
    });

    const shipping =
      (subtotal > 4999 ? 0 : 199) + (data.payment_method === "cod" ? COD_FEE : 0);
    const gst = Math.round(subtotal * 0.05);
    const total = subtotal + shipping + gst;

    let razorpayOrderId: string | null = null;
    let razorpayKeyId: string | null = null;

    if (data.payment_method === "razorpay") {
      const keyId = process.env["RAZORPAY_KEY_ID"];
      const keySecret = process.env["RAZORPAY_KEY_SECRET"];
      if (!keyId || !keySecret) {
        throw new Error("Online payment is not configured yet. Please choose Cash on Delivery.");
      }
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        },
        body: JSON.stringify({
          amount: Math.round(total * 100),
          currency: "INR",
          notes: { user_id: userId },
        }),
      });
      if (!res.ok) {
        console.error("[razorpay] order create failed", res.status, await res.text());
        throw new Error("Could not start the payment. Please try again.");
      }
      const rzp = (await res.json()) as { id: string };
      razorpayOrderId = rzp.id;
      razorpayKeyId = keyId;
    }

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        email: data.email,
        phone: data.phone,
        ship_first_name: data.ship_first_name,
        ship_last_name: data.ship_last_name,
        ship_address: data.ship_address,
        ship_apartment: data.ship_apartment ?? null,
        ship_city: data.ship_city,
        ship_state: data.ship_state,
        ship_pincode: data.ship_pincode,
        ship_country: data.ship_country,
        notes: data.notes ?? null,
        subtotal,
        shipping,
        gst,
        total,
        payment_method: data.payment_method,
        razorpay_order_id: razorpayOrderId,
      })
      .select("id,order_number,total")
      .single();
    if (orderErr) throw new Error(orderErr.message);

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(lines.map((l) => ({ ...l, order_id: order.id })));
    if (itemsErr) throw new Error(itemsErr.message);

    if (data.payment_method === "cod") {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: finErr } = await supabaseAdmin.rpc("finalize_paid_order", {
        _order_id: order.id,
        _payment_id: null as unknown as string,
      });
      if (finErr) throw new Error(finErr.message);
      return {
        orderId: order.id as string,
        orderNumber: order.order_number as string,
        total: Number(order.total),
        paid: true as const,
        razorpay: null,
      };
    }

    return {
      orderId: order.id as string,
      orderNumber: order.order_number as string,
      total: Number(order.total),
      paid: false as const,
      razorpay: {
        keyId: razorpayKeyId!,
        orderId: razorpayOrderId!,
        amount: Math.round(total * 100),
      },
    };
  });

const verifySchema = z.object({
  order_id: z.string().uuid(),
  razorpay_order_id: z.string().min(4).max(120),
  razorpay_payment_id: z.string().min(4).max(120),
  razorpay_signature: z.string().min(4).max(255),
});

export const verifyCheckoutPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => verifySchema.parse(data))
  .handler(async ({ data, context }) => {
    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keySecret) throw new Error("Payment verification is not configured.");

    const { data: order, error } = await context.supabase
      .from("orders")
      .select("id,user_id,status,razorpay_order_id,order_number")
      .eq("id", data.order_id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order || order.user_id !== context.userId) throw new Error("Order not found.");
    if (order.razorpay_order_id !== data.razorpay_order_id) throw new Error("Payment mismatch.");

    const { createHmac, timingSafeEqual } = await import("crypto");
    const expected = createHmac("sha256", keySecret)
      .update(`${data.razorpay_order_id}|${data.razorpay_payment_id}`)
      .digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(data.razorpay_signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("Payment could not be verified.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: finErr } = await supabaseAdmin.rpc("finalize_paid_order", {
      _order_id: data.order_id,
      _payment_id: data.razorpay_payment_id,
    });
    if (finErr) throw new Error(finErr.message);

    return { ok: true as const, orderNumber: order.order_number as string };
  });

export const getMyOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: order, error } = await context.supabase
      .from("orders")
      .select(
        "id,order_number,email,phone,status,payment_method,razorpay_payment_id,subtotal,shipping,gst,total,created_at,ship_first_name,ship_last_name,ship_address,ship_apartment,ship_city,ship_state,ship_pincode,ship_country,courier_name,tracking_number,tracking_url,shipped_at,estimated_delivery_date,delivered_at",
      )
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!order) throw new Error("Order not found.");

    const { data: items, error: itemsErr } = await context.supabase
      .from("order_items")
      .select("*")
      .eq("order_id", data.id);
    if (itemsErr) throw new Error(itemsErr.message);

    return { order, items: items ?? [] };
  });
