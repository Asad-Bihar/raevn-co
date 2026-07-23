import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { toast } from "sonner";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — RAEVN" },
      { name: "description", content: "Join the RAEVN Circle for early access to limited-run pieces and 5% back on every order." },
      { property: "og:title", content: "Create account — RAEVN" },
      { property: "og:description", content: "Join the RAEVN Circle for early access and 5% back on every order." },
      { property: "og:url", content: "https://raevn-india.lovable.app/register" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/register" }],
  }),
  component: Register,
});

function Register() {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { display_name: `${first} ${last}`.trim() },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created", { description: "Welcome to RAEVN." });
    // If a session was created (auto-confirm), route by role; otherwise send to login
    if (data.session) {
      const { data: role } = await supabase.from("user_roles").select("role").eq("role", "admin").maybeSingle();
      navigate({ to: role ? "/admin" : "/account" });
    } else {
      navigate({ to: "/login" });
    }
  }

  async function handleGoogle() {
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) toast.error(result.error.message);
    else if (!result.redirected) {
      const { data: role } = await supabase.from("user_roles").select("role").eq("role", "admin").maybeSingle();
      navigate({ to: role ? "/admin" : "/account" });
    }
  }

  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Join the house</h1>
      <p className="text-muted-foreground mb-10">Members receive early access and 5% back on every order.</p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <input required aria-label="First name" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
          <input required aria-label="Last name" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        </div>
        <input required type="email" aria-label="Email address" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <input required type="password" aria-label="Password" placeholder="Password (min 6 characters)" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <button disabled={loading} className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60">
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> OR <div className="h-px flex-1 bg-border" />
      </div>
      <button onClick={handleGoogle} className="w-full border border-border py-4 tracked hover:border-gold transition">
        Continue with Google
      </button>
      <div className="mt-8 text-center text-sm text-muted-foreground">
        Already a member? <Link to="/login" className="text-gold gold-underline">Sign in</Link>
      </div>
    </div>
  );
}
