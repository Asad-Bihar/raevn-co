import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { productsQueryOptions } from "@/lib/products";
import { useWishlist } from "@/lib/store";
import { ProductCard } from "@/components/site/ProductCard";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — RAEVN" },
      { name: "description", content: "Your saved RAEVN pieces — kept in one place, ready to revisit or move into your bag." },
      { property: "og:title", content: "Wishlist — RAEVN" },
      { property: "og:description", content: "Your saved RAEVN pieces, kept in one place." },
      { property: "og:url", content: "https://raevn-india.lovable.app/wishlist" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/wishlist" }],
  }),
  component: Wishlist,
});

function Wishlist() {
  const ids = useWishlist((s) => s.ids);
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const items = products.filter((p) => ids.includes(p.id));

  return (
    <div className="container-luxe py-16">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Wishlist</h1>
      <p className="text-muted-foreground mb-12">{items.length} saved piece{items.length === 1 ? "" : "s"}.</p>
      {items.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-muted-foreground">You haven't saved any pieces yet.</p>
          <Link to="/shop" className="mt-6 inline-block tracked border border-gold text-gold px-8 py-4 hover:bg-gold hover:text-gold-foreground transition">
            Discover Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}
