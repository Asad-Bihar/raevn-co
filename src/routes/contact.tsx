import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact RAEVN — Atelier in Mumbai" },
      { name: "description", content: "Reach the RAEVN atelier in Kala Ghoda, Mumbai — for orders, bespoke requests, or press. We respond within 24 hours." },
      { property: "og:title", content: "Contact RAEVN — Atelier in Mumbai" },
      { property: "og:description", content: "Reach the RAEVN atelier in Kala Ghoda, Mumbai for orders, bespoke requests, or press." },
      { property: "og:url", content: "https://raevn-india.lovable.app/contact" },
    ],
    links: [{ rel: "canonical", href: "https://raevn-india.lovable.app/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const [sending, setSending] = useState(false);

  return (
    <div className="container-luxe py-16 md:py-24 grid md:grid-cols-2 gap-16">
      <div>
        <div className="tracked text-gold mb-4">In touch</div>
        <h1 className="font-display text-5xl md:text-6xl leading-tight">We would love to hear from you.</h1>
        <p className="mt-6 text-muted-foreground leading-relaxed">
          Whether you have a question about a piece, an order, or a bespoke request — the atelier is at your service.
        </p>
        <div className="mt-10 space-y-4 text-sm">
          <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-gold" /> studio@raevn.com</div>
          <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-gold" /> +91 22 4000 0000</div>
          <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-gold" /> Kala Ghoda, Mumbai 400001</div>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSending(true);
          setTimeout(() => {
            setSending(false);
            toast.success("Message received", { description: "The atelier will respond within 24 hours." });
            (e.target as HTMLFormElement).reset();
          }, 800);
        }}
        className="space-y-5"
      >
        <input required name="name" aria-label="Your name" placeholder="Name" className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-gold" />
        <input required type="email" name="email" aria-label="Your email address" placeholder="Email" className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-gold" />
        <input name="subject" aria-label="Subject" placeholder="Subject" className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-gold" />
        <textarea required rows={5} name="message" aria-label="Your message" placeholder="Message" className="w-full bg-transparent border-b border-border py-3 outline-none focus:border-gold resize-none" />
        <button disabled={sending} className="w-full bg-foreground text-background py-4 tracked hover:bg-gold hover:text-gold-foreground transition disabled:opacity-60">
          {sending ? "Sending…" : "Send Message"}
        </button>
      </form>
    </div>
  );
}
