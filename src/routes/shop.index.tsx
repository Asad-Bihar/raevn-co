import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CATEGORIES, productsQueryOptions } from "@/lib/products";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/shop/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Shop — RAEVN" },
      { name: "description", content: "Shop the full RAEVN collection — oversized outerwear, knitwear, cargo, tailoring, and accessories from an Indian quiet-luxury house." },
      { property: "og:title", content: "Shop — RAEVN" },
      { property: "og:description", content: "Shop the full RAEVN collection — oversized outerwear, knitwear, cargo, tailoring, and accessories." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "https://raevn-co.lovable.app/shop" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-co.lovable.app/shop" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://raevn-co.lovable.app/" },
            { "@type": "ListItem", position: 2, name: "Shop", item: "https://raevn-co.lovable.app/shop" },
          ],
        }),
      },
    ],
  }),
  errorComponent: ({ error, reset }) => (
    <div className="container-luxe py-32 text-center">
      <h1 className="font-display text-3xl">Couldn't load the collection</h1>
      <p className="text-muted-foreground mt-2">{error.message}</p>
      <button onClick={reset} className="mt-6 tracked gold-underline">Try again</button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="container-luxe py-32 text-center text-muted-foreground">No pieces found.</div>
  ),
  component: Shop,
});

function Shop() {
  const { c, sort = "new" } = Route.useSearch();
  const [priceMax, setPriceMax] = useState(30000);
  const { data: products } = useSuspenseQuery(productsQueryOptions);

  const active = CATEGORIES.find((cat) => cat.slug === c);
  const filtered = useMemo(() => {
    let list = active ? products.filter(active.filter) : products;
    list = list.filter((p) => p.price <= priceMax);
    switch (sort) {
      case "price-asc": return [...list].sort((a, b) => a.price - b.price);
      case "price-desc": return [...list].sort((a, b) => b.price - a.price);
      case "popular": return [...list].sort((a, b) => Number(!!b.isBestseller) - Number(!!a.isBestseller));
      default: return [...list].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    }
  }, [active, sort, priceMax, products]);

  return (
    <div>
      <div className="border-b border-border/60">
        <div className="container-luxe py-16 md:py-20">
          <div className="tracked text-gold mb-4">Collection</div>
          <h1 className="font-display text-5xl md:text-7xl">{active?.label ?? "All Pieces"}</h1>
          <p className="mt-4 text-muted-foreground max-w-lg">
            {filtered.length} piece{filtered.length === 1 ? "" : "s"} · Considered, limited, made to be lived in.
          </p>
        </div>
      </div>

      <div className="container-luxe py-10 grid lg:grid-cols-[240px_1fr] gap-10">
        {/* Filters */}
        <aside className="space-y-8">
          <div>
            <h3 className="tracked text-foreground/70 mb-4">Category</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/shop"
                  search={{}}
                  className={`hover:text-gold ${!active ? "text-gold" : ""}`}
                >
                  All
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to="/shop"
                    search={{ c: cat.slug }}
                    className={`hover:text-gold ${active?.slug === cat.slug ? "text-gold" : ""}`}
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="tracked text-foreground/70 mb-4">Price</h3>
            <input
              type="range" min={1000} max={30000} step={500}
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              aria-label={`Maximum price filter, up to ₹${priceMax.toLocaleString("en-IN")}`}
              className="w-full accent-gold"
            />
            <div className="mt-2 text-xs text-muted-foreground">Up to ₹{priceMax.toLocaleString("en-IN")}</div>
          </div>
        </aside>

        {/* Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs text-muted-foreground">{filtered.length} results</span>
            <div className="flex items-center gap-3 text-xs">
              <span className="tracked text-muted-foreground">Sort</span>
              <SortSelect value={sort} />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-24 text-center text-muted-foreground">No pieces match these filters.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {filtered.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SortSelect({ value }: { value: string }) {
  const navigate = Route.useNavigate();
  return (
    <select
      value={value}
      aria-label="Sort products"
      onChange={(e) =>
        navigate({
          search: (prev: Record<string, unknown>) => ({
            ...prev,
            sort: e.target.value as "new" | "popular" | "price-asc" | "price-desc",
          }),
        })
      }
      className="bg-transparent border border-border px-3 py-2 focus:border-gold outline-none"
    >
      <option value="new">Newest</option>
      <option value="popular">Popular</option>
      <option value="price-asc">Price: Low to High</option>
      <option value="price-desc">Price: High to Low</option>
    </select>
  );
}
