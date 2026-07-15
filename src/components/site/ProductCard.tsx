import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import { formatINR, useWishlist } from "@/lib/store";
import type { Product } from "@/lib/products";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { has, toggle } = useWishlist();
  const wished = has(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="group"
    >
      <Link
        to="/shop/$slug"
        params={{ slug: product.slug }}
        className="block relative aspect-[4/5] overflow-hidden bg-muted"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="tracked bg-background/90 text-foreground px-2 py-1">New</span>
          )}
          {product.isSale && (
            <span className="tracked bg-gold text-gold-foreground px-2 py-1">Sale</span>
          )}
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            toggle(product.id);
          }}
          aria-label="Wishlist"
          className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/85 backdrop-blur-sm flex items-center justify-center hover:bg-background transition"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-gold text-gold" : ""}`} />
        </button>
      </Link>
      <div className="pt-4 flex items-start justify-between gap-4">
        <div>
          <Link
            to="/shop/$slug"
            params={{ slug: product.slug }}
            className="text-sm font-medium leading-tight"
          >
            {product.name}
          </Link>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            {product.colors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                className="h-2.5 w-2.5 rounded-full ring-1 ring-border"
                style={{ background: c.hex }}
                title={c.name}
              />
            ))}
            {product.colors.length > 3 && <span>+{product.colors.length - 3}</span>}
          </div>
        </div>
        <div className="text-right text-sm">
          <div>{formatINR(product.price)}</div>
          {product.compareAt && (
            <div className="text-muted-foreground line-through text-xs">
              {formatINR(product.compareAt)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
