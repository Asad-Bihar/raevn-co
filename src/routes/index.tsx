import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import hero from "@/assets/hero.jpg";
import c1 from "@/assets/collection-1.jpg";
import c2 from "@/assets/collection-2.jpg";
import c3 from "@/assets/collection-3.jpg";
import { productsQueryOptions } from "@/lib/products";
import { ProductCard } from "@/components/site/ProductCard";

const SITE_URL = "https://raevn-india.lovable.app";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "RAEVN — Quiet Luxury Fashion" },
      { name: "description", content: "Shop RAEVN — an Indian quiet-luxury fashion house. Cashmere overcoats, weighted knits, and tailoring cut in limited runs, made to be worn for a decade." },
      { property: "og:title", content: "RAEVN — Quiet Luxury Fashion" },
      { property: "og:description", content: "Shop RAEVN — an Indian quiet-luxury fashion house. Cashmere overcoats, weighted knits, and tailoring cut in limited runs, made to be worn for a decade." },
      { property: "og:url", content: `${SITE_URL}/` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "RAEVN",
          url: SITE_URL,
          description: "Indian quiet-luxury fashion house — considered, limited-run pieces made to be worn for a decade.",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Kala Ghoda",
            addressLocality: "Mumbai",
            postalCode: "400001",
            addressCountry: "IN",
          },
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer service",
            email: "studio@raevn.com",
            telephone: "+91-22-4000-0000",
          },
          sameAs: ["https://instagram.com"],
        }),
      },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="container-luxe py-32 text-center">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <p className="text-muted-foreground mt-2">{error.message}</p>
    </div>
  ),
  notFoundComponent: () => <div className="container-luxe py-32">Not found</div>,
  component: Home,
});

function Home() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const featuredList = featured.length > 0 ? featured : products.slice(0, 4);
  const trending = products.slice(2, 6);
  const bestsellers = products.filter((p) => p.isBestseller);
  const saleItems = products.filter((p) => p.isSale).slice(0, 2);

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[92vh] w-full overflow-hidden">
        <motion.img
          src={hero}
          alt="RAEVN Winter '26 campaign"
          width={1600}
          height={1920}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] md:object-center"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent md:from-background/90 md:via-background/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />

        <div className="relative container-luxe min-h-[92vh] flex items-end md:items-center pb-16 md:pb-0">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <div className="tracked text-gold mb-6">Winter Collection · MMXXVI</div>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl leading-[0.95]">
              Quiet luxury, <br />
              <em className="not-italic text-cream">boldly worn.</em>
            </h1>
            <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-md leading-relaxed">
              A study in restraint. Cashmere overcoats, weighted knits, and tailoring cut with intent — released in limited runs.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/shop"
                search={{ c: "new" }}
                className="group inline-flex items-center gap-3 bg-foreground text-background px-8 py-4 tracked hover:bg-gold hover:text-gold-foreground transition-colors"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center px-8 py-4 tracked border border-border hover:border-gold hover:text-gold transition"
              >
                Our Story
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 right-8 hidden md:block tracked text-muted-foreground rotate-90 origin-bottom-right">
          Scroll ·
        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="container-luxe py-24 md:py-32">
        <div className="flex items-end justify-between mb-12 md:mb-16">
          <div>
            <div className="tracked text-gold mb-4">Featured</div>
            <h2 className="font-display text-4xl md:text-5xl">The Winter Edit</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-block tracked gold-underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {featuredList.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* CATEGORIES SPLIT */}
      <section className="container-luxe pb-24 md:pb-32">
        <div className="grid md:grid-cols-3 gap-4 md:gap-6">
          {[
            { img: c1, label: "Knitwear", to: "/shop", search: { c: "oversized" } },
            { img: c2, label: "Hoodies", to: "/shop", search: { c: "hoodies" } },
            { img: c3, label: "Cargo", to: "/shop", search: { c: "cargo" } },
          ].map((cat, i) => (
            <motion.div
              key={cat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link to={cat.to} search={cat.search} className="group relative block aspect-[3/4] overflow-hidden">
                <img src={cat.img} alt={`${cat.label} collection`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-8">
                  <div className="font-display text-3xl md:text-4xl">{cat.label}</div>
                  <div className="tracked text-gold mt-2 flex items-center gap-2">
                    Shop now <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FLASH SALE STRIP */}
      <section className="border-y border-border/60 bg-card">
        <div className="container-luxe py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="tracked text-gold mb-4">Members' Preview · 48 Hours</div>
            <h2 className="font-display text-4xl md:text-6xl leading-[1]">
              Up to 30% off <br /><em className="not-italic text-gold">select archive.</em>
            </h2>
            <p className="mt-5 text-muted-foreground max-w-md">
              Final pieces from the resort collection. Once they're gone, they don't return.
            </p>
            <Link to="/shop" search={{ c: "sale" }} className="mt-8 inline-flex items-center gap-3 tracked border border-gold text-gold px-8 py-4 hover:bg-gold hover:text-gold-foreground transition">
              Shop Sale <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {saleItems.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="container-luxe py-24 md:py-32">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="tracked text-gold mb-4">Trending</div>
            <h2 className="font-display text-4xl md:text-5xl">Most Loved</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {trending.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="relative">
        <div className="grid md:grid-cols-2">
          <div className="aspect-[4/5] md:aspect-auto">
            <img src={hero} alt="RAEVN editorial campaign" loading="lazy" className="h-full w-full object-cover" />
          </div>
          <div className="bg-card flex items-center px-8 md:px-16 py-20">
            <div className="max-w-md">
              <div className="tracked text-gold mb-4">Manifesto</div>
              <h3 className="font-display text-4xl md:text-5xl leading-tight">
                Fewer pieces. <br /> Made to last a decade.
              </h3>
              <p className="mt-6 text-muted-foreground leading-relaxed">
                Every RAEVN garment is developed with a single question — will you still want to wear this in ten years? We make in small batches, from mills we know, with fabrics that soften with age.
              </p>
              <Link to="/about" className="mt-8 inline-flex items-center gap-2 tracked gold-underline">
                Read our manifesto <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      {bestsellers.length > 0 && (
        <section className="container-luxe py-24 md:py-32">
          <div className="text-center mb-16">
            <div className="tracked text-gold mb-4">Signature</div>
            <h2 className="font-display text-4xl md:text-5xl">Best Sellers</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {bestsellers.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* INSTAGRAM GALLERY */}
      <section className="container-luxe pb-24 md:pb-32">
        <div className="text-center mb-12">
          <div className="tracked text-gold mb-4">@raevn.official</div>
          <h2 className="font-display text-4xl md:text-5xl">As Worn</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
          {[hero, c1, c2, c3, c1, c2, c3, hero].map((src, i) => (
            <a key={i} href="https://instagram.com" target="_blank" rel="noreferrer" className="group relative aspect-square overflow-hidden">
              <img src={src} alt={`RAEVN community post ${i + 1} on Instagram`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors" />
            </a>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="border-t border-border/60 bg-card">
        <div className="container-luxe py-24">
          <div className="text-center mb-16">
            <div className="tracked text-gold mb-4">Voices</div>
            <h2 className="font-display text-4xl md:text-5xl">From the House</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { q: "The cashmere coat is the single most complimented piece in my wardrobe. Cut, weight, drape — flawless.", a: "Ananya S." },
              { q: "RAEVN feels like a house that respects its customer. The packaging alone is a moment.", a: "Kabir M." },
              { q: "I've owned the Noir crewneck for two years. It only gets better.", a: "Meera D." },
            ].map((r, i) => (
              <motion.blockquote
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="p-8 border border-border/60"
              >
                <p className="font-display text-xl leading-snug">"{r.q}"</p>
                <footer className="mt-6 tracked text-gold">— {r.a}</footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
