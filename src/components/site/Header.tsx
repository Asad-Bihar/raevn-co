import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useCart, useWishlist } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/shop", label: "Shop", search: {} },
  { to: "/shop", label: "New", search: { c: "new" } },
  { to: "/shop", label: "Women", search: { c: "women" } },
  { to: "/shop", label: "Men", search: { c: "men" } },
  { to: "/shop", label: "Oversized", search: { c: "oversized" } },
  { to: "/shop", label: "Sale", search: { c: "sale" } },
  { to: "/about", label: "About", search: {} },
  { to: "/contact", label: "Contact", search: {} },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const cartCount = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const wishCount = useWishlist((s) => s.ids.length);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <>
      <div className="bg-foreground text-background overflow-hidden">
        <div className="flex whitespace-nowrap py-2 text-[11px] tracking-[0.3em] uppercase animate-marquee">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="px-8">
              Complimentary shipping over ₹4,999 · New Winter '26 · Members earn 5% back
            </span>
          ))}
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b border-border/50 backdrop-blur-md transition-colors ${
          scrolled ? "bg-background/85" : "bg-background/40"
        }`}
      >
        <div className="container-luxe flex h-16 items-center justify-between md:h-20">
          <button
            className="md:hidden -ml-2 p-2"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="font-display text-2xl md:text-3xl tracking-[0.35em] md:absolute md:left-1/2 md:-translate-x-1/2">
            RAEVN
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs tracked">
            {NAV.slice(0, 6).map((n, i) => (
              <Link
                key={i}
                to={n.to}
                search={n.search}
                className="gold-underline text-foreground/80 hover:text-foreground"
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-3">
            {!signedIn && (
              <div className="hidden md:flex items-center gap-4 text-xs tracked mr-2">
                <Link to="/login" className="text-foreground/80 hover:text-gold">Sign in</Link>
                <Link to="/register" className="text-gold gold-underline">Join</Link>
              </div>
            )}
            <button aria-label="Search" className="p-2 hover:text-gold transition-colors">
              <Search className="h-4.5 w-4.5" />
            </button>
            <Link to={signedIn ? "/account" : "/login"} aria-label="Account" className="p-2 hover:text-gold transition-colors hidden sm:inline-flex">
              <User className="h-4.5 w-4.5" />
            </Link>
            <Link to="/wishlist" aria-label="Wishlist" className="p-2 hover:text-gold transition-colors relative">
              <Heart className="h-4.5 w-4.5" />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-gold text-[10px] text-gold-foreground flex items-center justify-center px-1">
                  {wishCount}
                </span>
              )}
            </Link>
            <Link to="/cart" aria-label="Cart" className="p-2 hover:text-gold transition-colors relative">
              <ShoppingBag className="h-4.5 w-4.5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 rounded-full bg-gold text-[10px] text-gold-foreground flex items-center justify-center px-1">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden"
          >
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-[82%] max-w-xs bg-card border-r border-border p-6 flex flex-col"
            >
              <div className="flex items-center justify-between mb-10">
                <span className="font-display text-2xl tracking-[0.3em]">RAEVN</span>
                <button onClick={() => setOpen(false)} aria-label="Close">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-5">
                {NAV.map((n, i) => (
                  <Link
                    key={i}
                    to={n.to}
                    search={n.search}
                    onClick={() => setOpen(false)}
                    className="font-display text-2xl"
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3 text-xs tracked text-muted-foreground">
                {signedIn ? (
                  <Link to="/account" onClick={() => setOpen(false)}>Account</Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setOpen(false)} className="text-foreground">Sign in</Link>
                    <Link to="/register" onClick={() => setOpen(false)} className="text-gold">Create account</Link>
                  </>
                )}
                <Link to="/wishlist" onClick={() => setOpen(false)}>Wishlist</Link>
                <Link to="/cart" onClick={() => setOpen(false)}>Cart</Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
