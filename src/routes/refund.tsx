import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/refund")({
  head: () => ({ meta: [{ title: "Refund Policy — RAEVN" }] }),
  component: Refund,
});

const items = [
  ["14-day returns", "Unworn, unwashed pieces with original tags may be returned within 14 days of delivery."],
  ["Refund method", "Refunds are issued to the original payment method within 5–7 business days of receipt at our warehouse."],
  ["Non-returnable", "Accessories, undergarments, and pieces marked Final Sale cannot be returned."],
  ["Exchanges", "We are happy to exchange for a different size, subject to availability. Please contact studio@raevn.com to arrange."],
  ["Damaged in transit", "In the rare event that your order arrives damaged, please write to us within 48 hours with photographs and we will make it right."],
];

function Refund() {
  return (
    <div className="container-luxe py-20 max-w-3xl">
      <h1 className="font-display text-4xl md:text-5xl mb-12">Refund Policy</h1>
      <div className="space-y-10">
        {items.map(([h, p]) => (
          <section key={h}>
            <h2 className="font-display text-2xl mb-3">{h}</h2>
            <p className="text-muted-foreground leading-relaxed">{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
