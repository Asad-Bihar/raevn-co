import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — RAEVN" }] }),
  component: Register,
});

function Register() {
  return (
    <div className="container-luxe py-20 max-w-md">
      <h1 className="font-display text-4xl md:text-5xl mb-3">Join the house</h1>
      <p className="text-muted-foreground mb-10">Members receive early access and 5% back on every order.</p>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-4">
          <input required placeholder="First name" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
          <input required placeholder="Last name" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        </div>
        <input required type="email" placeholder="Email" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <input required type="password" placeholder="Password" className="w-full bg-transparent border border-border px-4 py-4 focus:border-gold outline-none" />
        <button className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition">Create account</button>
      </form>
      <div className="mt-8 text-center text-sm text-muted-foreground">
        Already a member? <Link to="/login" className="text-gold gold-underline">Sign in</Link>
      </div>
    </div>
  );
}
