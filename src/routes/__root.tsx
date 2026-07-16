import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl tracking-tight text-foreground">Something went astray</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The atelier is momentarily offline. Please refresh, or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="tracked border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-gold-foreground transition"
          >
            Try again
          </button>
          <a href="/" className="tracked border border-border px-6 py-3 hover:border-foreground transition">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="text-center">
        <div className="font-display text-[7rem] md:text-[10rem] leading-none text-gold/80">404</div>
        <h2 className="mt-4 font-display text-2xl">This piece has gone missing</h2>
        <p className="mt-3 text-sm text-muted-foreground max-w-sm mx-auto">
          The page you are looking for has moved, sold out, or never existed.
        </p>
        <a href="/" className="mt-8 inline-block tracked border border-gold text-gold px-6 py-3 hover:bg-gold hover:text-gold-foreground transition">
          Return to store
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#0a0a0a" },
      { title: "RAEVN" },
      { name: "description", content: "RAEVN is a built for those who lead, not follow. Inspired by the intelligence, mystery, and strength of the raven." },
      { name: "author", content: "RAEVN" },
      { property: "og:title", content: "RAEVN" },
      { property: "og:description", content: "RAEVN is a built for those who lead, not follow. Inspired by the intelligence, mystery, and strength of the raven." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "RAEVN" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "RAEVN" },
      { name: "twitter:description", content: "RAEVN is a built for those who lead, not follow. Inspired by the intelligence, mystery, and strength of the raven." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ece47fdc-15d2-42d9-8c71-0a6f48311cd1/id-preview-6f38937f--b00443b8-84f6-4fdd-9e6a-c70a3cd8bfde.lovable.app-1784109293659.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ece47fdc-15d2-42d9-8c71-0a6f48311cd1/id-preview-6f38937f--b00443b8-84f6-4fdd-9e6a-c70a3cd8bfde.lovable.app-1784109293659.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Inter:wght@300;400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <Toaster theme="dark" />
      </div>
    </QueryClientProvider>
  );
}
