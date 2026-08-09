import { createFileRoute, Outlet, Navigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getMyAdminStatus } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — RAEVN" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Overview", exact: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/customers", label: "Customers" },
  { to: "/admin/reviews", label: "Reviews" },
  { to: "/admin/inventory", label: "Inventory" },
  { to: "/admin/collections", label: "Collections" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/settings", label: "Settings" },
] as const;

function AdminLayout() {
  const [sessionState, setSessionState] = useState<"loading" | "signed-in" | "signed-out">("loading");
  const fetchStatus = useServerFn(getMyAdminStatus);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSessionState(data.session ? "signed-in" : "signed-out");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setSessionState(session ? "signed-in" : "signed-out");
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => fetchStatus(),
    enabled: sessionState === "signed-in",
    retry: false,
  });

  if (sessionState === "loading" || (sessionState === "signed-in" && isLoading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="tracked text-muted-foreground text-sm">Verifying access…</p>
      </div>
    );
  }
  if (sessionState === "signed-out") return <Navigate to="/login" replace />;
  if (isError || !data?.isAdmin) return <Navigate to="/403" replace />;

  return (
    <div className="container-luxe py-10 grid lg:grid-cols-[220px_1fr] gap-10">
      <aside className="space-y-1 text-sm lg:sticky lg:top-24 lg:self-start">
        <div className="tracked text-foreground/60 mb-4">RAEVN Atelier</div>
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={"exact" in n && n.exact ? { exact: true } : undefined}
            className="block py-1.5 text-foreground/70 hover:text-gold [&.active]:text-gold [&.active]:font-medium"
          >
            {n.label}
          </Link>
        ))}
        <div className="pt-6 mt-6 border-t border-border">
          <Link to="/" className="block py-1.5 text-foreground/50 hover:text-gold text-xs tracked">
            ← Back to Store
          </Link>
        </div>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
