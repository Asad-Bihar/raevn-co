import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Stars } from "@/components/site/Stars";
import {
  listProductReviews,
  getMyReviewState,
  submitReview,
  deleteMyReview,
  type ReviewsPage,
} from "@/lib/reviews.functions";

const PAGE_SIZE = 5;

function formatDate(v: string) {
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const qc = useQueryClient();
  const fetchReviews = useServerFn(listProductReviews);
  const fetchState = useServerFn(getMyReviewState);

  const [page, setPage] = useState(0);
  const [pages, setPages] = useState<ReviewsPage[]>([]);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const reviewsQ = useQuery({
    queryKey: ["reviews", productId, page],
    queryFn: () => fetchReviews({ data: { productId, page, pageSize: PAGE_SIZE } }),
  });

  useEffect(() => {
    if (!reviewsQ.data) return;
    setPages((prev) => {
      const next = [...prev];
      next[page] = reviewsQ.data;
      return next.slice(0, page + 1);
    });
  }, [reviewsQ.data, page]);

  const stateQ = useQuery({
    queryKey: ["my-review", productId],
    queryFn: () => fetchState({ data: { productId } }),
    enabled: signedIn,
    retry: false,
  });

  const summary = pages[0] ?? reviewsQ.data;
  const shown = pages.flatMap((p) => p?.reviews ?? []);
  const hasMore = summary ? shown.length < summary.total : false;

  const refresh = () => {
    setPages([]);
    setPage(0);
    qc.invalidateQueries({ queryKey: ["reviews", productId] });
    qc.invalidateQueries({ queryKey: ["my-review", productId] });
  };

  return (
    <section id="reviews" className="container-luxe py-16 md:py-24 border-t border-border">
      <div className="grid lg:grid-cols-[320px_1fr] gap-10 lg:gap-16">
        <div className="lg:sticky lg:top-28 self-start">
          <h2 className="font-display text-3xl md:text-4xl">Reviews</h2>
          {summary && summary.total > 0 ? (
            <>
              <div className="mt-5 flex items-end gap-3">
                <span className="font-display text-5xl text-gold">{summary.average.toFixed(1)}</span>
                <div className="pb-1">
                  <Stars value={summary.average} />
                  <div className="text-xs text-muted-foreground mt-1">
                    {summary.total} {summary.total === 1 ? "review" : "reviews"}
                  </div>
                </div>
              </div>
              <div className="mt-6 space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => {
                  const count = summary.breakdown[String(n)] ?? 0;
                  const pct = summary.total ? (count / summary.total) * 100 : 0;
                  return (
                    <div key={n} className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="w-3 tabular-nums">{n}</span>
                      <Star className="h-3 w-3 text-gold fill-gold" aria-hidden />
                      <span className="h-px flex-1 bg-border relative">
                        <span className="absolute inset-y-0 left-0 h-px bg-gold" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="w-6 text-right tabular-nums">{count}</span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No reviews yet for {productName}. Verified buyers can be the first.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <ReviewComposer
            productId={productId}
            signedIn={signedIn}
            canReview={Boolean(stateQ.data?.canReview)}
            myReview={stateQ.data?.myReview ?? null}
            loading={signedIn && stateQ.isLoading}
            onDone={refresh}
          />

          {reviewsQ.isLoading && shown.length === 0 ? (
            <p className="text-sm text-muted-foreground mt-10">Loading reviews…</p>
          ) : shown.length === 0 ? null : (
            <ul className="mt-10 space-y-8">
              {shown.map((r) => (
                <li key={r.id} className="border-b border-border/60 pb-8 last:border-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={r.rating} />
                    {r.verified_purchase && (
                      <span className="tracked text-[10px] border border-gold/50 text-gold px-2 py-0.5">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  {r.title && <h3 className="mt-3 text-base font-medium">{r.title}</h3>}
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                    {r.body}
                  </p>
                  {r.images.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {r.images.map((src, i) => (
                        <a key={i} href={src} target="_blank" rel="noreferrer noopener">
                          <img
                            src={src}
                            alt={`Customer photo ${i + 1} for ${productName}`}
                            loading="lazy"
                            className="h-24 w-24 object-cover border border-border hover:border-gold transition"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 text-xs text-muted-foreground">
                    {r.author_name} · {formatDate(r.created_at)}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {hasMore && (
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={reviewsQ.isFetching}
              className="mt-8 border border-border px-6 py-3 tracked text-xs hover:border-gold hover:text-gold transition disabled:opacity-50"
            >
              {reviewsQ.isFetching ? "Loading…" : "Load more reviews"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

type MyReview = { id: string; rating: number; title: string | null; body: string; status: string } | null;

function ReviewComposer({
  productId,
  signedIn,
  canReview,
  myReview,
  loading,
  onDone,
}: {
  productId: string;
  signedIn: boolean;
  canReview: boolean;
  myReview: MyReview;
  loading: boolean;
  onDone: () => void;
}) {
  const send = useServerFn(submitReview);
  const remove = useServerFn(deleteMyReview);
  const inputRef = useRef<HTMLInputElement>(null);

  const [rating, setRating] = useState(myReview?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState(myReview?.title ?? "");
  const [body, setBody] = useState(myReview?.body ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setRating(myReview?.rating ?? 0);
    setTitle(myReview?.title ?? "");
    setBody(myReview?.body ?? "");
  }, [myReview?.id]);

  const submitM = useMutation({
    mutationFn: async () => {
      if (rating < 1) throw new Error("Please select a star rating.");
      if (body.trim().length < 10) throw new Error("Please write at least 10 characters.");
      const { data: auth } = await supabase.auth.getUser();
      const uid = auth.user?.id;
      if (!uid) throw new Error("Please sign in again.");

      const paths: string[] = [];
      if (files.length) {
        setUploading(true);
        try {
          for (const file of files) {
            const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
            const path = `${uid}/${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
            const { error } = await supabase.storage
              .from("review-images")
              .upload(path, file, { contentType: file.type, upsert: false });
            if (error) throw new Error(error.message);
            paths.push(path);
          }
        } finally {
          setUploading(false);
        }
      }
      return send({ data: { productId, rating, title: title.trim() || null, body: body.trim(), images: paths } });
    },
    onSuccess: () => {
      setFiles([]);
      toast.success("Review submitted", { description: "It will appear once approved by our team." });
      onDone();
    },
    onError: (e: unknown) =>
      toast.error("Could not submit review", {
        description: e instanceof Error ? e.message : "Please try again.",
      }),
  });

  const deleteM = useMutation({
    mutationFn: () => remove({ data: { id: myReview!.id } }),
    onSuccess: () => {
      toast.success("Review removed");
      setRating(0);
      setTitle("");
      setBody("");
      onDone();
    },
    onError: (e: unknown) =>
      toast.error("Could not remove review", { description: e instanceof Error ? e.message : "Please try again." }),
  });

  if (loading) {
    return <p className="text-sm text-muted-foreground">Checking your review eligibility…</p>;
  }

  if (!signedIn) {
    return (
      <div className="border border-border p-5 text-sm text-muted-foreground">
        <a href="/login" className="text-gold gold-underline">Sign in</a> to review this piece. Reviews are open to
        verified buyers only.
      </div>
    );
  }

  if (!canReview && !myReview) {
    return (
      <div className="border border-border p-5 text-sm text-muted-foreground">
        Only customers who have purchased this piece can leave a review.
      </div>
    );
  }

  const busy = submitM.isPending || uploading;

  return (
    <div className="border border-border p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl">{myReview ? "Your review" : "Write a review"}</h3>
        {myReview && (
          <span className="tracked text-[10px] border border-border px-2 py-0.5 capitalize text-muted-foreground">
            {myReview.status}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setHover(i)}
            onClick={() => setRating(i)}
            aria-label={`${i} star${i > 1 ? "s" : ""}`}
            className="p-1"
          >
            <Star className={`h-6 w-6 ${i <= (hover || rating) ? "fill-gold text-gold" : "text-border"}`} />
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder="Headline (optional)"
        aria-label="Review headline"
        className="mt-4 w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-gold outline-none"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={5}
        maxLength={3000}
        placeholder="Tell us about fit, fabric and finish…"
        aria-label="Review text"
        className="mt-3 w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-gold outline-none resize-y"
      />
      <div className="mt-1 text-right text-[11px] text-muted-foreground">{body.trim().length}/3000</div>

      <div className="mt-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          aria-label="Upload review images"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            const valid = picked.filter((f) => f.size <= 5 * 1024 * 1024 && f.type.startsWith("image/"));
            if (valid.length !== picked.length) toast.error("Images must be under 5MB each");
            setFiles((prev) => [...prev, ...valid].slice(0, 5));
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="text-xs tracked border border-border px-4 py-2.5 hover:border-gold hover:text-gold transition"
        >
          Add photos (max 5)
        </button>
        {files.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {files.map((f, i) => (
              <div key={i} className="relative">
                <img
                  src={URL.createObjectURL(f)}
                  alt={`Selected upload ${i + 1}`}
                  className="h-20 w-20 object-cover border border-border"
                />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setFiles((prev) => prev.filter((_, x) => x !== i))}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-background border border-border flex items-center justify-center hover:border-gold"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => submitM.mutate()}
          disabled={busy}
          className="bg-foreground text-background px-6 py-3 tracked text-xs hover:bg-gold hover:text-gold-foreground transition disabled:opacity-50"
        >
          {uploading ? "Uploading photos…" : submitM.isPending ? "Submitting…" : myReview ? "Update review" : "Submit review"}
        </button>
        {myReview && (
          <button
            type="button"
            onClick={() => deleteM.mutate()}
            disabled={deleteM.isPending}
            className="text-xs tracked text-muted-foreground hover:text-gold transition disabled:opacity-50"
          >
            {deleteM.isPending ? "Removing…" : "Delete review"}
          </button>
        )}
        <span className="text-[11px] text-muted-foreground">Reviews are published after moderation.</span>
      </div>
    </div>
  );
}
