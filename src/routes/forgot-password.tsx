import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot password — RAEVN" },
      { name: "description", content: "Reset your RAEVN account password." },
      { property: "og:title", content: "Forgot password — RAEVN" },
      { property: "og:description", content: "Reset your RAEVN account password." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Check your inbox for the reset link.");
  }

  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Reset password</h1>
      <p className="text-muted-foreground mb-10">
        Enter your email and we'll send you a secure link to choose a new password.
      </p>
      {sent ? (
        <div className="border border-border p-6 text-sm text-muted-foreground">
          A reset link has been sent to <span className="text-foreground">{email}</span>. It may take a moment to arrive.
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            required
            type="email"
            aria-label="Email address"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none"
          />
          <button
            disabled={loading}
            className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60"
          >
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
      <div className="mt-8 text-center text-sm text-muted-foreground">
        Remembered it? <Link to="/login" className="text-gold gold-underline">Sign in</Link>
      </div>
    </div>
  );
}
