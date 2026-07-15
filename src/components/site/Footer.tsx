import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-border/60 bg-background">
      <div className="container-luxe py-20 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2 max-w-md">
          <div className="font-display text-3xl tracking-[0.35em]">RAEVN</div>
          <p className="mt-6 text-sm text-muted-foreground leading-relaxed">
            Contemporary luxury, distilled. Considered silhouettes, honest fabrics,
            and a quiet reverence for craft — made in limited runs.
          </p>
          <form
            className="mt-8 flex gap-0 border-b border-border focus-within:border-gold transition-colors"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="bg-transparent flex-1 py-3 text-sm outline-none placeholder:text-muted-foreground"
            />
            <button className="tracked text-gold hover:text-foreground transition-colors">
              Subscribe
            </button>
          </form>
        </div>

        <div>
          <h4 className="tracked text-foreground/70 mb-5">Shop</h4>
          <ul className="space-y-3 text-sm">
            <li><Link to="/shop" search={{ c: "new" }} className="hover:text-gold">New Arrivals</Link></li>
            <li><Link to="/shop" search={{ c: "women" }} className="hover:text-gold">Women</Link></li>
            <li><Link to="/shop" search={{ c: "men" }} className="hover:text-gold">Men</Link></li>
            <li><Link to="/shop" search={{ c: "accessories" }} className="hover:text-gold">Accessories</Link></li>
            <li><Link to="/shop" search={{ c: "sale" }} className="hover:text-gold">Sale</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="tracked text-foreground/70 mb-5">House</h4>
          <ul className="space-y-3 text-sm">
            <li><Link to="/about" className="hover:text-gold">Our Story</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact</Link></li>
            <li><Link to="/track" className="hover:text-gold">Track Order</Link></li>
            <li><Link to="/privacy" className="hover:text-gold">Privacy</Link></li>
            <li><Link to="/refund" className="hover:text-gold">Refund Policy</Link></li>
            <li><Link to="/terms" className="hover:text-gold">Terms</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/50">
        <div className="container-luxe py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} RAEVN. All rights reserved.</span>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-2 hover:text-gold"
          >
            <Instagram className="h-4 w-4" /> @raevn.official
          </a>
        </div>
      </div>
    </footer>
  );
}
