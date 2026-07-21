import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettings,
});

type Settings = {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  currency: string;
  shippingFlat: number;
  freeShippingOver: number;
  gstRate: number;
  announcement: string;
  instagram: string;
  razorpayEnabled: boolean;
  codEnabled: boolean;
};

const DEFAULTS: Settings = {
  storeName: "RAEVN",
  supportEmail: "care@raevn.in",
  supportPhone: "+91 98765 43210",
  currency: "INR",
  shippingFlat: 199,
  freeShippingOver: 2500,
  gstRate: 5,
  announcement: "Complimentary shipping on orders above ₹2,500 · Signature packaging",
  instagram: "@raevn.india",
  razorpayEnabled: true,
  codEnabled: true,
};

const KEY = "raevn:admin:settings";

function AdminSettings() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setS({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {}
  }, []);

  const save = () => {
    localStorage.setItem(KEY, JSON.stringify(s));
    toast.success("Settings saved");
  };
  const reset = () => { setS(DEFAULTS); localStorage.removeItem(KEY); toast.success("Reset to defaults"); };

  return (
    <div>
      <h1 className="font-display text-4xl md:text-5xl mb-2">Settings</h1>
      <p className="text-muted-foreground mb-8">Store-wide preferences.</p>

      <div className="grid md:grid-cols-2 gap-8">
        <Section title="Brand">
          <Field l="Store name"><input value={s.storeName} onChange={(e) => set("storeName", e.target.value)} className={inp} /></Field>
          <Field l="Support email"><input value={s.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} className={inp} /></Field>
          <Field l="Support phone"><input value={s.supportPhone} onChange={(e) => set("supportPhone", e.target.value)} className={inp} /></Field>
          <Field l="Instagram handle"><input value={s.instagram} onChange={(e) => set("instagram", e.target.value)} className={inp} /></Field>
          <Field l="Announcement bar"><textarea value={s.announcement} onChange={(e) => set("announcement", e.target.value)} className={`${inp} h-20`} /></Field>
        </Section>

        <Section title="Commerce">
          <Field l="Currency"><input value={s.currency} onChange={(e) => set("currency", e.target.value.toUpperCase())} className={inp} /></Field>
          <Field l="Flat shipping (₹)"><input type="number" value={s.shippingFlat} onChange={(e) => set("shippingFlat", Number(e.target.value))} className={inp} /></Field>
          <Field l="Free shipping above (₹)"><input type="number" value={s.freeShippingOver} onChange={(e) => set("freeShippingOver", Number(e.target.value))} className={inp} /></Field>
          <Field l="GST rate (%)"><input type="number" value={s.gstRate} onChange={(e) => set("gstRate", Number(e.target.value))} className={inp} /></Field>
        </Section>

        <Section title="Payments">
          <label className="flex items-center gap-3 text-sm py-2">
            <input type="checkbox" checked={s.razorpayEnabled} onChange={(e) => set("razorpayEnabled", e.target.checked)} />
            Razorpay (cards, UPI, netbanking)
          </label>
          <label className="flex items-center gap-3 text-sm py-2">
            <input type="checkbox" checked={s.codEnabled} onChange={(e) => set("codEnabled", e.target.checked)} />
            Cash on Delivery
          </label>
          <p className="text-xs text-muted-foreground mt-2">Payment keys are managed as backend secrets.</p>
        </Section>

        <Section title="Danger zone">
          <p className="text-xs text-muted-foreground mb-3">Restore all settings to factory defaults.</p>
          <button onClick={reset} className="text-xs tracked text-destructive hover:underline">Reset all settings</button>
        </Section>
      </div>

      <div className="mt-10 flex justify-end">
        <button onClick={save} className="btn-luxe">Save settings</button>
      </div>
    </div>
  );
}

const inp = "w-full border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-gold";
function Field({ l, children }: { l: string; children: React.ReactNode }) {
  return <label className="block mb-3"><span className="tracked text-xs text-foreground/60 block mb-1">{l}</span>{children}</label>;
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-border p-6">
      <h2 className="font-display text-xl mb-4">{title}</h2>
      {children}
    </div>
  );
}
