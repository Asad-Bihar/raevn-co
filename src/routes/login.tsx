import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — RAEVN" },
      { name: "description", content: "Sign in to your RAEVN account to view orders, saved pieces, addresses, and Circle membership benefits." },
      { property: "og:title", content: "Sign in — RAEVN" },
      { property: "og:description", content: "Sign in to your RAEVN account." },
      { property: "og:url", content: "https://raevn-india.lovable.app/login" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/login" }],
  }),
  component: Login,
});

async function routeByRole(navigate: (opts: any) => void) {
  const { data } = await supabase.from("user_roles").select("role").eq("role", "admin").maybeSingle();
  navigate({ to: data ? "/admin" : "/account" });
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
    await routeByRole(navigate);
  }

  async function handleGoogle() {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) toast.error(result.error.message);
    else if (!result.redirected) await routeByRole(navigate);
  }

  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Welcome back</h1>
      <p className="text-muted-foreground mb-10">Sign in to your RAEVN account.</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input required type="email" aria-label="Email address" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <input required type="password" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <div className="flex justify-end -mt-1">
          <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-gold tracked">Forgot password?</Link>
        </div>
        <button disabled={loading} className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> OR <div className="h-px flex-1 bg-border" />
      </div>
      <button onClick={handleGoogle} className="w-full border border-border py-4 tracked hover:border-gold transition">
        Continue with Google
      </button>
      <div className="mt-8 text-center text-sm text-muted-foreground">
        New to RAEVN? <Link to="/register" className="text-gold gold-underline">Create an account</Link>
      </div>
    </div>
  );
}
