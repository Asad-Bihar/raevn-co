import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "My Account — RAEVN" },
      { name: "description", content: "Your RAEVN account — view recent orders, saved addresses, wishlist, and RAEVN Circle membership." },
      { property: "og:url", content: "https://raevn-india.lovable.app/account" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/account" }],
  }),
  component: Account,
});

const ORDERS = [
  { id: "RVN-10429", date: "12 Nov 2026", total: "₹29,780", status: "Delivered" },
  { id: "RVN-10388", date: "01 Oct 2026", total: "₹4,890", status: "Shipped" },
];

function Account() {
  const [sessionState, setSessionState] = useState<"loading" | "signed-in" | "signed-out">("loading");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSessionState(data.user ? "signed-in" : "signed-out");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSessionState(session ? "signed-in" : "signed-out");
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  if (sessionState === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="tracked text-muted-foreground text-sm">Loading your account…</p>
      </div>
    );
  }
  if (sessionState === "signed-out") return <Navigate to="/login" replace />;

  return (
    <div className="container-luxe py-16 grid lg:grid-cols-[240px_1fr] gap-12">
      <aside className="space-y-3 text-sm">
        <div className="tracked text-foreground/60 mb-3">Account</div>
        {["Overview", "Orders", "Addresses", "Wishlist"].map((n) => (
          <div key={n} className="hover:text-gold cursor-pointer">{n}</div>
        ))}
        <button type="button" onClick={handleSignOut} className="block text-left hover:text-gold cursor-pointer">
          Sign out
        </button>
      </aside>
      <div>

        <h1 className="font-display text-4xl md:text-5xl mb-2">Good evening, Sharib.</h1>
        <p className="text-muted-foreground mb-12">A summary of your account.</p>

        <section className="mb-12">
          <h2 className="font-display text-2xl mb-6">Recent Orders</h2>
          <div className="border border-border divide-y divide-border">
            {ORDERS.map((o) => (
              <div key={o.id} className="p-5 grid grid-cols-4 gap-4 items-center text-sm">
                <div className="font-medium">{o.id}</div>
                <div className="text-muted-foreground">{o.date}</div>
                <div>{o.total}</div>
                <div className="text-right">
                  <span className="tracked text-gold">{o.status}</span>
                </div>
              </div>
            ))}
          </div>
          <Link to="/track" className="mt-4 inline-block tracked gold-underline">Track an order</Link>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="border border-border p-6">
            <h3 className="tracked text-foreground/70 mb-3">Default Address</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sharib Khan<br />
              12 Peddar Road, Malabar Hill<br />
              Mumbai, MH 400026<br />
              India
            </p>
          </div>
          <div className="border border-border p-6">
            <h3 className="tracked text-foreground/70 mb-3">Membership</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              RAEVN Circle · Silver<br />
              Lifetime spend ₹87,340<br />
              ₹4,367 in credit
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
