import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Atelier Dashboard</h1>
      <p className="text-muted-foreground mb-10">Welcome back. You have full admin access.</p>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          { label: "Products", value: "—", hint: "Manage catalogue" },
          { label: "Orders", value: "—", hint: "Fulfilment queue" },
          { label: "Customers", value: "—", hint: "RAEVN Circle" },
        ].map((c) => (
          <div key={c.label} className="border border-border p-6">
            <div className="tracked text-foreground/60 text-xs">{c.label}</div>
            <div className="font-display text-3xl mt-2">{c.value}</div>
            <div className="text-xs text-muted-foreground mt-2">{c.hint}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
