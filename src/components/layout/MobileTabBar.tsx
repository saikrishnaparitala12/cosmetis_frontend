import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, LayoutGrid, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export function MobileTabBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { count, wishlist, openCartDrawer } = useCart();
  if (pathname.startsWith("/admin")) return null;

  const tabs = [
    { to: "/", label: "Home", Icon: Home },
    { to: "/categories", label: "Categories", Icon: LayoutGrid },
    { to: "/search", label: "Search", Icon: Search },
    { to: "/wishlist", label: "Wishlist", Icon: Heart },
    { to: "/cart", label: "Bag", Icon: ShoppingBag },
  ];

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5EAE1] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-14 items-stretch">
        {tabs.map(({ to, label, Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          const badgeCount = to === "/cart" ? count : to === "/wishlist" ? wishlist.length : 0;
          const content = (
            <>
              <span className="relative">
                <Icon
                  className={`h-[20px] w-[20px] ${active ? "text-[#008FC2]" : "text-[#687267]"}`}
                  strokeWidth={active ? 2.1 : 1.7}
                />
                {badgeCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#008FC2] px-1 text-[9px] font-bold leading-none text-white">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[9px] font-semibold ${active ? "text-[#008FC2]" : "text-[#687267]"}`}
              >
                {label}
              </span>
            </>
          );
          return (
            <li key={to} className="flex-1">
              {to === "/cart" ? (
                <button
                  type="button"
                  onClick={openCartDrawer}
                  aria-label={`Open shopping bag${count ? `, ${count} items` : ""}`}
                  className="flex h-full w-full flex-col items-center justify-center gap-0.5"
                >
                  {content}
                </button>
              ) : to === "/search" ? (
                <Link
                  to="/search"
                  search={{ q: "" }}
                  className="flex h-full flex-col items-center justify-center gap-0.5"
                >
                  {content}
                </Link>
              ) : (
                <Link
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className="flex h-full flex-col items-center justify-center gap-0.5"
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
