import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/403")({
  head: () => ({
    meta: [
      { title: "403 — Forbidden — RAEVN" },
      { name: "description", content: "You do not have access to this area." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Forbidden,
});

function Forbidden() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="font-display text-[7rem] md:text-[10rem] leading-none text-gold/80">403</div>
        <h1 className="mt-4 font-display text-2xl">Access restricted</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This area is reserved for RAEVN atelier staff. If you believe this is a mistake, please contact support.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="tracked border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-gold-foreground transition">
            Return home
          </Link>
          <Link to="/login" className="tracked border border-border px-6 py-3 hover:border-foreground transition">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
