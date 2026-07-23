import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Choose a new password — RAEVN" },
      { name: "description", content: "Set a new password for your RAEVN account." },
      { property: "og:title", content: "Choose a new password — RAEVN" },
      { property: "og:description", content: "Set a new password for your RAEVN account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase places the recovery session in the URL hash; the client picks it up automatically.
    supabase.auth.getSession().then(({ data }) => {
      setReady(Boolean(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return toast.error("Passwords do not match");
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/account" });
  }

  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">New password</h1>
      <p className="text-muted-foreground mb-10">Choose a new password for your RAEVN account.</p>
      {!ready ? (
        <div className="border border-border p-6 text-sm text-muted-foreground">
          This reset link is invalid or has expired.{" "}
          <Link to="/forgot-password" className="text-gold gold-underline">Request a new one</Link>.
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            required
            type="password"
            aria-label="New password"
            placeholder="New password (min 6 characters)"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none"
          />
          <input
            required
            type="password"
            aria-label="Confirm new password"
            placeholder="Confirm new password"
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none"
          />
          <button
            disabled={loading}
            className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60"
          >
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      )}
    </div>
  );
}
