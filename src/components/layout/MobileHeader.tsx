import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Search, ShoppingBag, User, Menu, Heart, X, Home, LayoutGrid,
  Tag, Phone, ChevronDown, MapPin,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { useQuery } from "@tanstack/react-query";
import { categoriesApi } from "@/lib/api";

const NAV_LINKS = [
  { label: "Face", to: "/category/skin", sub: ["Face Wash", "Moisturizer", "Serum", "Sunscreen", "Toner"] },
  { label: "Hair", to: "/category/hair", sub: ["Shampoo", "Conditioner", "Hair Oil", "Hair Mask", "Serum"] },
  { label: "Body", to: "/category/bath-body", sub: ["Body Wash", "Body Lotion", "Scrub", "Deodorant"] },
  { label: "Baby", to: "/category/mom-baby", sub: ["Baby Wash", "Baby Lotion", "Baby Oil", "Diapers"] },
  { label: "Makeup", to: "/category/makeup", sub: ["Lipstick", "Foundation", "Mascara", "Kajal", "Blush"] },
  { label: "Fragrance", to: "/category/fragrance", sub: ["Perfume", "Body Mist", "Deodorant"] },
  { label: "Men", to: "/category/men", sub: ["Face Wash", "Moisturizer", "Beard Care", "Body Wash"] },
  { label: "All Products", to: "/categories", sub: [] },
] as const;

const DRAWER_LINKS = [
  { icon: Home, label: "Home", to: "/" },
  { icon: LayoutGrid, label: "All Categories", to: "/categories" },
  { icon: Search, label: "Search", to: "/search" },
  { icon: Heart, label: "Wishlist", to: "/wishlist" },
  { icon: ShoppingBag, label: "Cart", to: "/cart" },
  { icon: User, label: "Account", to: "/account" },
  { icon: Tag, label: "Offers", to: "/search" },
  { icon: Phone, label: "Contact Us", to: "/" },
] as const;

// Category tab icons mapping (emoji fallback)
const CAT_ICONS: Record<string, string> = {
  bestsellers: "⭐",
  "flash-sale": "⚡",
  monsoon: "🌧️",
  rice: "🌾",
  face: "✨",
  skin: "✨",
  hair: "💆",
  body: "🧴",
  baby: "👶",
  makeup: "💄",
  fragrance: "🌸",
  men: "🧔",
};

function MegaMenu({ label, to, sub }: { label: string; to: string; sub: readonly string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!sub.length) {
    return (
      <Link
        to={to}
        className="shrink-0 px-4 py-3 text-[12px] font-semibold tracking-wide text-[#1D1D1D] hover:text-[#00AFEF] transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-[#00AFEF]"
      >
        {label}
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link
        to={to}
        className="flex items-center gap-0.5 shrink-0 px-4 py-3 text-[12px] font-semibold tracking-wide text-[#1D1D1D] hover:text-[#00AFEF] transition-colors whitespace-nowrap border-b-2 border-transparent hover:border-[#00AFEF]"
      >
        {label}
        <ChevronDown className="h-3 w-3" />
      </Link>
      {open && (
        <div className="absolute left-0 top-full z-50 min-w-[180px] rounded-b-xl border border-[#E6E8E7] bg-white shadow-lg py-2">
          {sub.map((s) => (
            <Link
              key={s}
              to={to}
              className="block px-4 py-2 text-xs text-[#1D1D1D] hover:bg-[#F5F5F5] hover:text-[#00AFEF] transition-colors"
            >
              {s}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function MobileHeader() {
  const { count } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesApi.getAll,
  });

  if (isAdmin) return null;

  // Build category tabs: prepend static tabs matching screenshot
  const staticTabs = [
    { id: "bestsellers", name: "Bestsellers", slug: "bestsellers", icon: "⭐" },
    { id: "flash-sale", name: "Flash Sale", slug: "flash-sale", icon: "⚡" },
    { id: "monsoon", name: "Monsoon", slug: "monsoon", icon: "🌧️" },
    { id: "rice", name: "Rice", slug: "rice", icon: "🌾" },
    { id: "face", name: "Face", slug: "skin", icon: "✨" },
  ];

  const dynamicTabs = categories.slice(0, 8).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: CAT_ICONS[c.slug] ?? "🛍️",
  }));

  const allTabs = [...staticTabs, ...dynamicTabs];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        {/* ── Announcement bar ── */}
        <div className="bg-[#F04438] text-white overflow-hidden">
          <div className="flex h-8 items-center justify-center px-4 text-center text-[11px] font-semibold">
            <span className="hidden sm:block">
              Premium Beauty Products &nbsp;|&nbsp; Get Upto 35% Off On Orders Above ₹999 | Use Code: <strong>REDEEM35</strong> | SHOP NOW
            </span>
            <span className="block sm:hidden truncate">
              Get Upto 35% Off | Use Code: REDEEM35
            </span>
          </div>
        </div>

        {/* ── DESKTOP header ── */}
        <div className="hidden md:block border-b border-[#E6E8E7]">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-6">
            <Link to="/" className="shrink-0">
              <span className="text-xl font-black text-[#00AFEF] tracking-tight">Beauty Boutique</span>
            </Link>
            <Link
              to="/search"
              className="flex h-10 flex-1 max-w-xl items-center gap-2 rounded-md border border-[#E6E8E7] bg-[#F5F5F5] px-3 text-sm text-[#727272] hover:border-[#00AFEF] transition-colors"
            >
              <Search className="h-4 w-4 shrink-0 text-[#727272]" />
              <span>Search for Serum, Face Wash, Shampoo...</span>
              <span className="ml-auto rounded bg-[#00AFEF] px-3 py-1 text-xs font-bold text-white">Search</span>
            </Link>
            <div className="flex items-center gap-1">
              <Link to="/wishlist" className="flex flex-col items-center gap-0.5 px-3 py-1 text-[#1D1D1D] hover:text-[#00AFEF]">
                <Heart className="h-5 w-5" strokeWidth={1.6} />
                <span className="text-[10px] font-medium">Wishlist</span>
              </Link>
              <Link to="/cart" className="relative flex flex-col items-center gap-0.5 px-3 py-1 text-[#1D1D1D] hover:text-[#00AFEF]">
                <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
                <span className="text-[10px] font-medium">Cart</span>
                {count > 0 && (
                  <span className="absolute right-1 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#00AFEF] px-1 text-[10px] font-bold text-white">
                    {count}
                  </span>
                )}
              </Link>
              <Link to="/account" className="flex flex-col items-center gap-0.5 px-3 py-1 text-[#1D1D1D] hover:text-[#00AFEF]">
                <User className="h-5 w-5" strokeWidth={1.6} />
                <span className="text-[10px] font-medium">Login</span>
              </Link>
            </div>
          </div>
          <div className="border-t border-[#E6E8E7]">
            <nav className="mx-auto flex max-w-7xl items-center gap-0 px-6 overflow-x-auto scrollbar-none">
              {NAV_LINKS.map((n) => (
                <MegaMenu key={n.label} label={n.label} to={n.to} sub={n.sub} />
              ))}
            </nav>
          </div>
        </div>

        {/* ── MOBILE header ── */}
        <div className="md:hidden">
          {/* Top row: hamburger | "Discover Our Goodness" | search icon */}
          <div className="flex items-center gap-2 px-3 pt-3 pb-1">
            <button
              onClick={() => setDrawerOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center text-[#1D1D1D]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" strokeWidth={2} />
            </button>

            {/* Brand tagline */}
            <div className="flex-1">
              <p className="text-[11px] font-medium text-[#727272] italic leading-none">Discover Our</p>
              <p className="text-[20px] font-extrabold text-[#1D1D1D] leading-tight">Goodness</p>
            </div>

            {/* Search icon */}
            <Link
              to="/search"
              aria-label="Search"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#E0E0E0] bg-[#F7F7F7]"
            >
              <Search className="h-4.5 w-4.5 text-[#1D1D1D]" strokeWidth={2} />
            </Link>
          </div>

          {/* Category tab rail */}
          <div className="scrollbar-none flex overflow-x-auto border-b border-[#F0F0F0] bg-white">
            {allTabs.map((tab) => {
              const isActive = pathname === `/category/${tab.slug}` || pathname === `/${tab.slug}`;
              return (
                <Link
                  key={tab.id}
                  to="/category/$slug"
                  params={{ slug: tab.slug }}
                  className={`flex shrink-0 flex-col items-center gap-1 px-3 py-2 relative ${isActive ? "text-[#00AFEF]" : "text-[#1D1D1D]"}`}
                >
                  <span className="text-[18px] leading-none">{tab.icon}</span>
                  <span className={`text-[10px] font-semibold whitespace-nowrap ${isActive ? "text-[#00AFEF]" : "text-[#1D1D1D]"}`}>
                    {tab.name}
                  </span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00AFEF] rounded-t-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* ── Mobile Drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6E8E7] px-4 py-3">
              <span className="text-lg font-black text-[#00AFEF]">Beauty Boutique</span>
              <button onClick={() => setDrawerOpen(false)} className="grid h-8 w-8 place-items-center text-[#727272]" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 bg-[#EBF5E0] px-4 py-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[#00AFEF] text-white shrink-0">
                <User className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#1D1D1D]">Hi, Beautiful!</p>
                <p className="text-[11px] text-[#727272]">Sign in for orders & rewards</p>
              </div>
              <button
                onClick={() => { setDrawerOpen(false); navigate({ to: "/sign-in" }); }}
                className="shrink-0 rounded-full bg-[#00AFEF] px-3 py-1 text-[11px] font-bold text-white"
              >
                Sign In
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-2">
              {DRAWER_LINKS.map(({ icon: Icon, label, to }) => (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#1D1D1D] hover:bg-[#F5F5F5] transition-colors"
                >
                  <Icon className="h-4 w-4 text-[#00AFEF] shrink-0" />
                  {label}
                  {label === "Cart" && count > 0 && (
                    <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-[#00AFEF] px-1 text-[10px] font-bold text-white">
                      {count}
                    </span>
                  )}
                </Link>
              ))}

              <div className="mx-4 my-2 border-t border-[#E6E8E7]" />
              <p className="px-4 pb-1 pt-1 text-[10px] font-bold uppercase tracking-widest text-[#727272]">Shop by Category</p>
              {NAV_LINKS.filter((n) => n.label !== "All Products").map((n) => (
                <Link
                  key={n.label}
                  to={n.to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center px-4 py-2.5 text-sm text-[#1D1D1D] hover:bg-[#F5F5F5] transition-colors"
                >
                  {n.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-[#E6E8E7] px-4 py-3 flex items-center gap-2 text-xs text-[#727272]">
              <MapPin className="h-4 w-4 text-[#00AFEF] shrink-0" />
              <span>Deliver to <strong className="text-[#1D1D1D]">India</strong></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
