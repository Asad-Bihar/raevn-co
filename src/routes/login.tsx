import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — RAEVN" }] }),
  component: Login,
});

function Login() {
  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Welcome back</h1>
      <p className="text-muted-foreground mb-10">Sign in to your RAEVN account.</p>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <input required type="email" placeholder="Email" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <input required type="password" placeholder="Password" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <div className="text-right"><Link to="/login" className="text-xs text-gold gold-underline">Forgot password?</Link></div>
        <button className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition">Sign in</button>
      </form>
      <div className="mt-8 text-center text-sm text-muted-foreground">
        New to RAEVN? <Link to="/register" className="text-gold gold-underline">Create an account</Link>
      </div>
    </div>
  );
}
