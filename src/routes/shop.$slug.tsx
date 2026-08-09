import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "motion/react";
import { Heart, Minus, Plus, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  productBySlugQueryOptions,
  productsQueryOptions,
  type Product,
} from "@/lib/products";
import { formatINR, useCart, useWishlist } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductReviews } from "@/components/site/ProductReviews";
import { toast } from "sonner";

export const Route = createFileRoute("/shop/$slug")({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.ensureQueryData(
      productBySlugQueryOptions(params.slug),
    );
    if (!product) throw notFound();
    context.queryClient.ensureQueryData(productsQueryOptions);
    return { product };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Not found — RAEVN" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const url = `https://raevn-co.lovable.app/shop/${params.slug}`;
    return {
      meta: [
        { title: `${p.name} — RAEVN` },
        { name: "description", content: p.description },
        { property: "og:title", content: `${p.name} — RAEVN` },
        { property: "og:description", content: p.description },
        { property: "og:image", content: p.images[0] },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.images[0] },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            image: p.images,
            description: p.description,
            sku: p.id,
            brand: { "@type": "Brand", name: "RAEVN" },
            category: p.category,
            offers: {
              "@type": "Offer",
              url,
              priceCurrency: "INR",
              price: p.price,
              availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://raevn-co.lovable.app/" },
              { "@type": "ListItem", position: 2, name: "Shop", item: "https://raevn-co.lovable.app/shop" },
              { "@type": "ListItem", position: 3, name: p.name, item: url },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-luxe py-32 text-center">
      <h1 className="font-display text-4xl">Piece not found</h1>
      <Link to="/shop" className="mt-6 inline-block tracked gold-underline">Back to shop</Link>
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <div className="container-luxe py-32 text-center">
      <h1 className="font-display text-3xl">Couldn't load this piece</h1>
      <p className="text-muted-foreground mt-2">{error.message}</p>
      <button onClick={reset} className="mt-6 tracked gold-underline">Try again</button>
    </div>
  ),
  component: PDP,
});

function PDP() {
  const { slug } = Route.useParams();
  const { data: product } = useSuspenseQuery(productBySlugQueryOptions(slug));
  const { data: allProducts } = useSuspenseQuery(productsQueryOptions);
  const navigate = useNavigate();
  const [activeImg, setActiveImg] = useState(0);
  // product is guaranteed non-null: loader throws notFound() otherwise
  const p = product as Product;
  const [size, setSize] = useState(p.sizes[0]);
  const [color, setColor] = useState(p.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const addToCart = useCart((s) => s.add);
  const wish = useWishlist();
  const wished = wish.has(p.id);

  const related = allProducts
    .filter((x) => x.id !== p.id && x.category === p.category)
    .slice(0, 4);

  const addNow = () => {
    addToCart({
      id: p.id, slug: p.slug, name: p.name,
      price: p.price, image: p.images[0],
      size, color, qty,
    });
    toast.success("Added to bag", { description: `${p.name} · ${size} · ${color}` });
  };

  return (
    <div>
      <div className="container-luxe pt-6 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-gold">Home</Link> <span className="px-2">/</span>
        <Link to="/shop" className="hover:text-gold">Shop</Link> <span className="px-2">/</span>
        <span className="text-foreground">{p.name}</span>
      </div>

      <div className="container-luxe py-8 grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-20">
        {/* Gallery */}
        <div>
          <div
            className="relative aspect-[4/5] overflow-hidden bg-muted cursor-zoom-in"
            onClick={() => setZoom((z) => !z)}
          >
            <motion.img
              key={activeImg}
              src={p.images[activeImg]}
              alt={p.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className={`h-full w-full object-cover transition-transform duration-500 ${zoom ? "scale-150" : "scale-100"}`}
            />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {p.images.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`aspect-square overflow-hidden border-2 transition ${
                  activeImg === i ? "border-gold" : "border-transparent hover:border-border"
                }`}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="lg:sticky lg:top-28 self-start">
          <div className="tracked text-gold mb-3">{p.category}</div>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl">{formatINR(p.price)}</span>
            {p.compareAt && (
              <span className="text-muted-foreground line-through">{formatINR(p.compareAt)}</span>
            )}
          </div>
          <p className="mt-6 text-muted-foreground leading-relaxed">{p.description}</p>

          <div className="mt-4 text-xs tracked">
            {p.stock > 0 ? (
              <span className="text-gold">
                In stock{p.stock <= 5 ? ` · only ${p.stock} left` : ""}
              </span>
            ) : (
              <span className="text-muted-foreground">Out of stock</span>
            )}
          </div>

          {/* Color */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <span className="tracked text-foreground/70">Color · {color}</span>
            </div>
            <div className="flex gap-3">
              {p.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setColor(c.name)}
                  aria-label={c.name}
                  className={`h-9 w-9 rounded-full ring-1 ring-border transition ${
                    color === c.name ? "ring-2 ring-gold ring-offset-2 ring-offset-background" : ""
                  }`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <span className="tracked text-foreground/70">Size</span>
              <button className="text-xs text-gold gold-underline">Size Chart</button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`py-3 text-sm border transition ${
                    size === s
                      ? "border-gold text-gold"
                      : "border-border hover:border-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Qty */}
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-border">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="p-3 hover:text-gold"><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity" className="p-3 hover:text-gold"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={() => wish.toggle(p.id)}
              className="p-3 border border-border hover:border-gold transition"
              aria-label="Wishlist"
            >
              <Heart className={`h-4 w-4 ${wished ? "fill-gold text-gold" : ""}`} />
            </button>
          </div>

          {/* CTA */}
          <div className="mt-6 grid gap-3">
            <button
              onClick={addNow}
              disabled={p.stock <= 0}
              className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              {p.stock > 0 ? "Add to Bag" : "Sold Out"}
            </button>
            <button
              onClick={() => { addNow(); navigate({ to: "/checkout" }); }}
              disabled={p.stock <= 0}
              className="w-full border border-gold text-gold py-4 tracked hover:bg-gold hover:text-gold-foreground transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              Buy Now
            </button>
          </div>

          {/* Perks */}
          <div className="mt-8 grid grid-cols-3 gap-4 py-6 border-y border-border text-xs text-muted-foreground">
            <div className="flex flex-col items-center text-center gap-2"><Truck className="h-4 w-4 text-gold" /> Free shipping over ₹4,999</div>
            <div className="flex flex-col items-center text-center gap-2"><RotateCcw className="h-4 w-4 text-gold" /> 14-day returns</div>
            <div className="flex flex-col items-center text-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> Authenticity guaranteed</div>
          </div>

          {/* Details */}
          <dl className="mt-8 space-y-4 text-sm">
            <div>
              <dt className="tracked text-foreground/70">Fabric</dt>
              <dd className="text-muted-foreground mt-1">{p.fabric}</dd>
            </div>
            <div>
              <dt className="tracked text-foreground/70">Care</dt>
              <dd className="text-muted-foreground mt-1">{p.care}</dd>
            </div>
            <div>
              <dt className="tracked text-foreground/70">Delivery</dt>
              <dd className="text-muted-foreground mt-1">Estimated 3–5 business days across India.</dd>
            </div>
          </dl>
        </div>
      </div>

      <ProductReviews productId={p.id} productName={p.name} />

      {/* Related */}
      {related.length > 0 && (
        <section className="container-luxe py-24">
          <h2 className="font-display text-3xl md:text-4xl mb-10">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((rp, i) => <ProductCard key={rp.id} product={rp} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
