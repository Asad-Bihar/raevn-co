import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track Order — RAEVN" },
      { name: "description", content: "Enter your RAEVN order ID and email to view live status — from placed to delivered." },
      { property: "og:title", content: "Track Order — RAEVN" },
      { property: "og:description", content: "Track your RAEVN order from placed to delivered." },
      { property: "og:url", content: "https://raevn-india.lovable.app/track" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/track" }],
  }),
  component: Track,
});

function Track() {
  const [status, setStatus] = useState<null | { id: string; step: number }>(null);
  const steps = ["Placed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];

  return (
    <div className="container-luxe py-20 max-w-2xl">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Track your order</h1>
      <p className="text-muted-foreground mb-10">Enter your order ID and email to view status.</p>
      <form
        onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setStatus({ id: String(f.get("id")), step: 3 }); }}
        className="grid grid-cols-[1fr_1fr_auto] gap-3"
      >
        <input required name="id" placeholder="Order ID (RVN-XXXXX)" className="bg-transparent border border-border px-4 py-3 outline-none focus:border-gold" />
        <input required type="email" name="email" placeholder="Email" className="bg-transparent border border-border px-4 py-3 outline-none focus:border-gold" />
        <button className="tracked bg-foreground text-background px-6 hover:bg-gold hover:text-gold-foreground transition">Track</button>
      </form>

      {status && (
        <div className="mt-12">
          <div className="tracked text-gold mb-3">Order {status.id}</div>
          <div className="space-y-4">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-4">
                <div className={`h-3 w-3 rounded-full ${i <= status.step ? "bg-gold" : "bg-border"}`} />
                <div className={i <= status.step ? "text-foreground" : "text-muted-foreground"}>{s}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
