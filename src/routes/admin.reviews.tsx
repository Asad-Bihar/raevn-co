import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listAdminReviews, setReviewStatus, deleteReview } from "@/lib/admin.functions";
import type { AdminReviewStatus } from "@/lib/admin.functions";
import { Stars } from "@/components/site/Stars";

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviews,
});

const FILTERS = ["all", "pending", "approved", "rejected"] as const;

function AdminReviews() {
  const qc = useQueryClient();
  const fetchList = useServerFn(listAdminReviews);
  const setStatus = useServerFn(setReviewStatus);
  const remove = useServerFn(deleteReview);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");

  const { data, isLoading } = useQuery({ queryKey: ["admin-reviews"], queryFn: () => fetchList() });

  const rows = useMemo(() => {
    const all = (data ?? []) as any[];
    return filter === "all" ? all : all.filter((r) => r.status === filter);
  }, [data, filter]);

  const statusM = useMutation({
    mutationFn: (v: { id: string; status: AdminReviewStatus }) => setStatus({ data: v }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-reviews"] });
      toast.success("Review updated");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  const deleteM = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-reviews"] });
      toast.success("Review deleted");
    },
    onError: (e: any) => toast.error(e?.message ?? "Failed"),
  });

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Reviews</h1>
      <p className="text-muted-foreground mb-8">Moderate customer feedback. Only approved reviews go live.</p>

      <div className="flex flex-wrap gap-2 mb-6 text-xs tracked">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 border capitalize ${
              filter === f ? "border-gold text-gold" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No {filter === "all" ? "" : filter} reviews.</p>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <article key={r.id} className="border border-border p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{r.products?.name ?? "Product"}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.author_name} · {new Date(r.created_at).toLocaleDateString()}
                    {r.verified_purchase ? " · Verified purchase" : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Stars value={r.rating} />
                  <span className="tracked text-[10px] border border-border px-2 py-0.5 capitalize text-muted-foreground">
                    {r.status}
                  </span>
                </div>
              </div>

              {r.title && <h2 className="mt-3 text-base">{r.title}</h2>}
              <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">{r.body}</p>

              {r.image_urls?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.image_urls.map((src: string, i: number) => (
                    <a key={i} href={src} target="_blank" rel="noreferrer noopener">
                      <img src={src} alt="" className="h-20 w-20 object-cover border border-border" />
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-3 text-xs tracked">
                <button
                  onClick={() => statusM.mutate({ id: r.id, status: "approved" })}
                  disabled={statusM.isPending}
                  className="border border-gold text-gold px-4 py-2 hover:bg-gold hover:text-gold-foreground transition disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => statusM.mutate({ id: r.id, status: "rejected" })}
                  disabled={statusM.isPending}
                  className="border border-border px-4 py-2 hover:text-foreground text-muted-foreground transition disabled:opacity-50"
                >
                  Reject
                </button>
                <button
                  onClick={() => {
                    if (confirm("Delete this review permanently?")) deleteM.mutate(r.id);
                  }}
                  disabled={deleteM.isPending}
                  className="px-4 py-2 text-muted-foreground hover:text-destructive transition disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
