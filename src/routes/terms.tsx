import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — RAEVN" },
      { name: "description", content: "The terms governing your use of the RAEVN website and purchases — orders, pricing, IP, liability, and governing law." },
      { property: "og:title", content: "Terms & Conditions — RAEVN" },
      { property: "og:description", content: "Terms governing your use of the RAEVN website and purchases." },
      { property: "og:url", content: "https://raevn-india.lovable.app/terms" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/terms" }],
  }),
  component: Terms,
});

const items = [
  ["Acceptance", "By using the RAEVN website or purchasing from us, you agree to these terms."],
  ["Orders", "All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order."],
  ["Pricing", "All prices are in Indian Rupees and inclusive of applicable taxes unless otherwise stated."],
  ["Intellectual property", "All content, imagery, and designs on this site are the exclusive property of RAEVN."],
  ["Limitation of liability", "RAEVN's liability is limited to the value of the goods purchased. We are not liable for any indirect or consequential loss."],
  ["Governing law", "These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Mumbai."],
];

function Terms() {
  return (
    <div className="container-luxe py-20 max-w-3xl">
      <h1 className="font-display text-4xl md:text-5xl mb-12">Terms & Conditions</h1>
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
