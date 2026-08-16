import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutGrid, Tag, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export function MobileTabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { count } = useCart();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return null;

  const tabs = [
    { to: "/", label: "Home", type: "me" as const },
    { to: "/categories", label: "Categories", type: "icon" as const, Icon: LayoutGrid },
    { to: "/search", label: "Offers", type: "icon" as const, Icon: Tag },
    { to: "/account", label: "Account", type: "icon" as const, Icon: User },
    { to: "/cart", label: "Cart", type: "icon" as const, Icon: ShoppingBag },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
      {/* Free delivery nudge */}
      <div className="flex items-center gap-1.5 border-t border-[#D4EDBA] bg-[#EBF5E0] px-3 py-1.5">
        <span className="text-[11px] text-[#388E3C]">
          🚚 Add <strong>₹399</strong> more to get <strong>FREE delivery</strong>
        </span>
      </div>

      {/* Tab bar */}
      <nav className="border-t border-[#EBEBEB] bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="flex h-[56px] items-stretch">
          {tabs.map((t) => {
            const active = t.to === "/" ? pathname === "/" : pathname.startsWith(t.to);
            return (
              <li key={t.to} className="flex-1">
                <Link to={t.to} className="flex h-full flex-col items-center justify-center gap-0.5">
                  {t.type === "me" ? (
                    <span
                      className={`flex h-[22px] w-[22px] items-center justify-center rounded text-[9px] font-black text-white ${active ? "bg-[#00AFEF]" : "bg-[#757575]"}`}
                    >
                      me
                    </span>
                  ) : (
                    <div className="relative">
                      <t.Icon
                        className={`h-[22px] w-[22px] ${active ? "text-[#00AFEF]" : "text-[#757575]"}`}
                        strokeWidth={active ? 2.2 : 1.8}
                      />
                      {t.to === "/cart" && count > 0 && (
                        <span className="absolute -right-2 -top-1.5 grid h-[14px] min-w-[14px] place-items-center rounded-full bg-[#F04438] px-0.5 text-[9px] font-bold text-white leading-none">
                          {count > 9 ? "9+" : count}
                        </span>
                      )}
                    </div>
                  )}
                  <span className={`text-[10px] font-medium ${active ? "text-[#00AFEF]" : "text-[#757575]"}`}>
                    {t.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
