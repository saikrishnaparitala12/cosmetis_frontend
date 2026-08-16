import { createFileRoute, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { LayoutDashboard, Package, LayoutGrid, Image, Tag, Percent, Settings, Users, LogOut, Menu, X, ShoppingBag, Star } from "lucide-react";
import { getAdminToken, clearAdminToken } from "@/lib/api/admin";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const navItems = [
  { to: "/admin/dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/orders" as const, label: "Orders", icon: ShoppingBag },
  { to: "/admin/products" as const, label: "Products", icon: Package },
  { to: "/admin/reviews" as const, label: "Reviews", icon: Star },
  { to: "/admin/categories" as const, label: "Categories", icon: LayoutGrid },
  { to: "/admin/banners" as const, label: "Banners", icon: Image },
  { to: "/admin/brands" as const, label: "Brands", icon: Tag },
  { to: "/admin/offers" as const, label: "Offers", icon: Percent },
  { to: "/admin/site-content" as const, label: "Site Content", icon: Settings },
  { to: "/admin/users" as const, label: "Users", icon: Users },
] as const;

function NavLinks({ pathname, onClick }: { pathname: string; onClick?: () => void }) {
  return (
    <>
      {navItems.map(({ to, label, icon: Icon }) => {
        const active = pathname.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            onClick={onClick}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </>
  );
}

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/admin" || pathname === "/admin/") {
      navigate({ to: "/admin/dashboard", replace: true });
    }
  }, [pathname, navigate]);

  const isAuthPage = pathname === "/admin/login" || pathname === "/admin/setup-2fa";

  useEffect(() => {
    if (!isAuthPage && !getAdminToken()) {
      navigate({ to: "/admin/login" });
    }
  }, [navigate, isAuthPage]);

  if (isAuthPage) return <Outlet />;
  if (!getAdminToken()) return null;

  function logout() {
    clearAdminToken();
    setSidebarOpen(false);
    navigate({ to: "/admin/login" });
  }

  return (
    <div className="flex min-h-screen bg-muted">
      {/* Mobile header bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
        <button onClick={() => setSidebarOpen(true)} className="text-muted-foreground">
          <Menu className="h-5 w-5" />
        </button>
        <span className="text-base font-black text-primary">Beauty Admin</span>
        <button onClick={logout} className="text-muted-foreground">
          <LogOut className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile overlay sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex h-full w-64 flex-col border-r border-border bg-card">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="text-base font-black text-primary">Beauty Admin</span>
              <button onClick={() => setSidebarOpen(false)} className="text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 p-3">
              <NavLinks pathname={pathname} onClick={() => setSidebarOpen(false)} />
            </nav>
            <button
              onClick={logout}
              className="flex items-center gap-2.5 border-t border-border px-5 py-4 text-sm text-muted-foreground hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden w-56 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-14 items-center border-b border-border px-5">
          <span className="text-lg font-black text-primary">Beauty Admin</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          <NavLinks pathname={pathname} />
        </nav>
        <button
          onClick={logout}
          className="flex items-center gap-2.5 border-t border-border px-6 py-4 text-sm text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-4 pt-20 lg:p-6 lg:pt-6">
        <Outlet />
      </main>
    </div>
  );
}
