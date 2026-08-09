import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export type PublicReview = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  author_name: string;
  verified_purchase: boolean;
  created_at: string;
  images: string[];
};

export type ReviewsPage = {
  reviews: PublicReview[];
  total: number;
  average: number;
  breakdown: Record<string, number>;
};

const listInput = z.object({
  productId: z.string().uuid(),
  page: z.number().int().min(0).max(200).default(0),
  pageSize: z.number().int().min(1).max(24).default(5),
});

export const listProductReviews = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => listInput.parse(data))
  .handler(async ({ data }): Promise<ReviewsPage> => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabasePublic = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const from = data.page * data.pageSize;
    const to = from + data.pageSize - 1;

    const [listRes, allRes] = await Promise.all([
      supabasePublic
        .from("reviews")
        .select("id,rating,title,body,author_name,verified_purchase,created_at,images", { count: "exact" })
        .eq("product_id", data.productId)
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .range(from, to),
      supabasePublic
        .from("reviews")
        .select("rating")
        .eq("product_id", data.productId)
        .eq("status", "approved"),
    ]);

    if (listRes.error) throw new Error(listRes.error.message);
    if (allRes.error) throw new Error(allRes.error.message);

    const ratings = (allRes.data ?? []).map((r) => r.rating);
    const breakdown: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
    for (const r of ratings) breakdown[String(r)] = (breakdown[String(r)] ?? 0) + 1;
    const average = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    const rows = listRes.data ?? [];
    let signed: Record<string, string> = {};
    const paths = rows.flatMap((r) => r.images ?? []);
    if (paths.length) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: urls } = await supabaseAdmin.storage
        .from("review-images")
        .createSignedUrls(paths, 60 * 60);
      signed = Object.fromEntries(
        (urls ?? [])
          .filter((u) => u.signedUrl && u.path)
          .map((u) => [u.path as string, u.signedUrl as string]),
      );
    }

    return {
      reviews: rows.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        body: r.body,
        author_name: r.author_name,
        verified_purchase: r.verified_purchase,
        created_at: r.created_at,
        images: (r.images ?? []).map((p) => signed[p]).filter(Boolean) as string[],
      })),
      total: ratings.length,
      average: Math.round(average * 10) / 10,
      breakdown,
    };
  });

export const getMyReviewState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ productId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const [{ data: purchased, error: pErr }, { data: mine, error: mErr }] = await Promise.all([
      supabase.rpc("has_purchased", { _user_id: userId, _product_id: data.productId }),
      supabase
        .from("reviews")
        .select("id,rating,title,body,status,created_at")
        .eq("product_id", data.productId)
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
    if (pErr) throw new Error(pErr.message);
    if (mErr) throw new Error(mErr.message);
    return { canReview: Boolean(purchased), myReview: mine ?? null };
  });

const submitInput = z.object({
  productId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().nullable(),
  body: z.string().trim().min(10, "Please write at least 10 characters").max(3000),
  images: z.array(z.string().trim().max(400)).max(5).default([]),
});

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => submitInput.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: purchased, error: pErr } = await supabase.rpc("has_purchased", {
      _user_id: userId,
      _product_id: data.productId,
    });
    if (pErr) throw new Error(pErr.message);
    if (!purchased) throw new Error("Only verified buyers can review this piece.");

    // every uploaded path must live in the caller's own folder
    const images = data.images.filter((p) => p.startsWith(`${userId}/`));

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name,first_name")
      .eq("id", userId)
      .maybeSingle();
    const authorName =
      profile?.display_name?.trim() || profile?.first_name?.trim() || "RAEVN Customer";

    const { error } = await supabase.from("reviews").upsert(
      {
        product_id: data.productId,
        user_id: userId,
        rating: data.rating,
        title: data.title?.trim() || null,
        body: data.body.trim(),
        images,
        author_name: authorName,
        verified_purchase: true,
        status: "pending" as const,
      },
      { onConflict: "product_id,user_id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const deleteMyReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("reviews")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
