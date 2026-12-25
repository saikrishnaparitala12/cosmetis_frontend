import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { CheckCircle } from "lucide-react";

import appCss from "../styles.css?url";
import { CartProvider, useCart } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { CartDrawer } from "@/components/layout/CartDrawer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-[#00AFEF] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00AFEF]/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-[#00AFEF] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#00AFEF]/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-[#E6E8E7] bg-white px-4 py-2 text-sm font-medium text-[#1D1D1D] transition-colors hover:bg-[#F5F5F5]"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Beauty Boutique | Natural Skin Care, Hair Care & Beauty Products" },
      {
        name: "description",
        content:
          "Explore skincare, haircare, body care and beauty products in the Beauty Boutique catalogue.",
      },
      {
        property: "og:title",
        content: "Beauty Boutique | Natural Skin Care, Hair Care & Beauty Products",
      },
      {
        property: "og:description",
        content:
          "Explore skincare, haircare, body care and beauty products in the Beauty Boutique catalogue.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function CartToast() {
  const { toast } = useCart();
  if (!toast) return null;
  return (
    <div
      className="fixed bottom-[68px] left-1/2 z-50 -translate-x-1/2 flex items-center gap-2.5 rounded-2xl bg-[#1D1D1D] px-4 py-3 shadow-xl md:bottom-6 animate-in fade-in slide-in-from-bottom-2 duration-200"
      style={{ minWidth: 240, maxWidth: "90vw" }}
    >
      {toast.image && (
        <img src={toast.image} alt="" className="h-9 w-9 rounded-lg object-cover shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-white/70">Added to cart</p>
        <p className="text-xs font-bold text-white truncate">{toast.name}</p>
      </div>
      <CheckCircle className="h-5 w-5 shrink-0 text-[#59A30E]" />
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  return (
    <QueryClientProvider client={queryClient}>
      {isAdmin ? (
        <AdminAuthProvider>
          <Outlet />
        </AdminAuthProvider>
      ) : (
        <AuthProvider>
          <CartProvider>
            <div className="flex min-h-screen flex-col bg-white">
              <MobileHeader />
              <main className={`flex-1 ${pathname === "/" ? "pb-14" : "pb-0"} md:pb-0`}>
                <Outlet />
              </main>
              <StoreFooter />
              <MobileTabBar />
              <CartToast />
              <CartDrawer />
            </div>
          </CartProvider>
        </AuthProvider>
      )}
    </QueryClientProvider>
  );
}
