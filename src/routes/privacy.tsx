import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — RAEVN" },
      { name: "description", content: "How RAEVN collects, uses, shares, and protects your personal information when you shop with us." },
      { property: "og:title", content: "Privacy Policy — RAEVN" },
      { property: "og:description", content: "How RAEVN collects, uses, and protects your personal information." },
      { property: "og:url", content: "https://raevn-india.lovable.app/privacy" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/privacy" }],
  }),
  component: () => <Legal title="Privacy Policy" body={PRIVACY} />,
});

const PRIVACY = [
  ["Information we collect", "We collect information you provide directly — name, email, shipping address, phone, and payment details — as well as data automatically gathered when you browse the site (cookies, IP address, device information)."],
  ["How we use it", "To process orders, personalise your experience, communicate about products and offers, and improve the site."],
  ["Sharing", "We share information only with the service providers required to fulfil your order — payment processors, courier partners, and analytics providers under strict confidentiality."],
  ["Your rights", "You may access, update, or delete your personal information at any time by writing to studio@raevn.com."],
  ["Cookies", "We use cookies to remember your bag, wishlist, and preferences. You may disable them in your browser settings."],
];

function Legal({ title, body }: { title: string; body: string[][] }) {
  return (
    <div className="container-luxe py-20 max-w-3xl">
      <h1 className="font-display text-4xl md:text-5xl mb-12">{title}</h1>
      <div className="space-y-10">
        {body.map(([h, p]) => (
          <section key={h}>
            <h2 className="font-display text-2xl mb-3">{h}</h2>
            <p className="text-muted-foreground leading-relaxed">{p}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
