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

  if (sessionState === "signed-out") {
    return <Navigate to="/login" replace />;
  }

  if (isError || !data?.isAdmin) {
    return <Navigate to="/403" replace />;
  }

  return (
    <div className="container-luxe py-12 grid lg:grid-cols-[220px_1fr] gap-10">
      <aside className="space-y-2 text-sm">
        <div className="tracked text-foreground/60 mb-3">Atelier</div>
        <Link to="/admin" className="block hover:text-gold [&.active]:text-gold" activeOptions={{ exact: true }}>
          Dashboard
        </Link>
      </aside>
      <div>
        <Outlet />
      </div>
    </div>
  );
}
