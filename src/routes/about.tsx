import { createFileRoute } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import c1 from "@/assets/collection-1.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — RAEVN" },
      { name: "description", content: "The RAEVN atelier — a Mumbai-founded house of quiet luxury, designing in limited runs from mills across Italy, Japan, and India." },
      { property: "og:title", content: "Our Story — RAEVN" },
      { property: "og:description", content: "The RAEVN atelier — a Mumbai-founded house of quiet luxury, designing in limited runs." },
      { property: "og:url", content: "https://raevn-india.lovable.app/about" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/about" }],
  }),
  component: About,
});

function About() {
  return (
    <div>
      <section className="relative h-[60vh] overflow-hidden">
        <img src={hero} alt="RAEVN atelier campaign imagery" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="relative container-luxe h-full flex items-end pb-16">
          <div>
            <div className="tracked text-gold mb-4">Est. MMXXII · Bombay</div>
            <h1 className="font-display text-5xl md:text-7xl">The house of RAEVN</h1>
          </div>
        </div>
      </section>

      <section className="container-luxe py-24 grid md:grid-cols-2 gap-16">
        <div>
          <div className="tracked text-gold mb-4">Manifesto</div>
          <h2 className="font-display text-4xl md:text-5xl leading-tight">Fewer, better, forever.</h2>
        </div>
        <div className="text-muted-foreground text-lg leading-relaxed space-y-6">
          <p>RAEVN was founded on a rejection of the seasonal churn. We design in limited runs, from mills we visit, in fabrics that reward wear.</p>
          <p>Every piece begins with the question: <em className="text-foreground">will you still want to wear this in ten years?</em> If the answer is uncertain, it does not leave the atelier.</p>
        </div>
      </section>

      <section className="container-luxe pb-24">
        <img src={c1} alt="Atelier workspace at RAEVN Mumbai" className="w-full aspect-[16/7] object-cover" />
      </section>

      <section className="container-luxe pb-24 grid md:grid-cols-3 gap-10 text-center">
        {[
          { n: "01", t: "Sourced", d: "From family-owned mills across Italy, Japan, and India." },
          { n: "02", t: "Made", d: "In small ateliers where every piece is inspected by hand." },
          { n: "03", t: "Kept", d: "Designed for a lifetime, repaired on request, resold on trade-in." },
        ].map((s) => (
          <div key={s.n}>
            <div className="font-display text-6xl text-gold mb-4">{s.n}</div>
            <h3 className="font-display text-2xl mb-3">{s.t}</h3>
            <p className="text-muted-foreground">{s.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
