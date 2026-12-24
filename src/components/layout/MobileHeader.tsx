import React from "react";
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

// Thin line-art SVG icons — one per category type, colour passed via `color` prop
function IconFace({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="14" cy="14" r="10" stroke={color} strokeWidth="1.6"/>
      <circle cx="10.5" cy="12.5" r="1.2" fill={color}/>
      <circle cx="17.5" cy="12.5" r="1.2" fill={color}/>
      <path d="M10.5 17.5 Q14 20.5 17.5 17.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" fill="none"/>
      <path d="M9 10.5 Q11 8.5 14 8.5 Q17 8.5 19 10.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function IconHair({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 22 Q7 14 10 10 Q12 7 14 7 Q16 7 18 10 Q21 14 20 22" stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none"/>
      <path d="M10 10 Q11 13 14 13 Q17 13 18 10" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M11 16 Q14 18 17 16" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <line x1="14" y1="13" x2="14" y2="22" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

function IconBody({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="14" cy="7" r="3" stroke={color} strokeWidth="1.5"/>
      <path d="M9 12 Q9 10 14 10 Q19 10 19 12 L18 20 H10 Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
      <line x1="10" y1="20" x2="9" y2="26" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="18" y1="20" x2="19" y2="26" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="9" y1="12" x2="6" y2="17" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="19" y1="12" x2="22" y2="17" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconBaby({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="14" cy="13" r="7" stroke={color} strokeWidth="1.5"/>
      <circle cx="11" cy="12" r="1" fill={color}/>
      <circle cx="17" cy="12" r="1" fill={color}/>
      <path d="M11 16 Q14 18.5 17 16" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
      <path d="M9 8 Q14 4 19 8" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
      <circle cx="9" cy="8" r="1.2" fill={color}/>
      <circle cx="19" cy="8" r="1.2" fill={color}/>
    </svg>
  );
}

function IconMakeup({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="11" y="14" width="6" height="10" rx="2" stroke={color} strokeWidth="1.5"/>
      <rect x="12" y="10" width="4" height="5" rx="1" stroke={color} strokeWidth="1.3"/>
      <path d="M13 10 L13 7 Q14 5.5 15 7 L15 10" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M6 10 Q8 6 10 9 Q11 11 10 13" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
      <path d="M22 10 Q20 6 18 9 Q17 11 18 13" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function IconFragrance({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="9" y="14" width="10" height="12" rx="3" stroke={color} strokeWidth="1.5"/>
      <rect x="11" y="10" width="6" height="5" rx="1.5" stroke={color} strokeWidth="1.3"/>
      <rect x="12.5" y="7" width="3" height="4" rx="1" stroke={color} strokeWidth="1.2"/>
      <path d="M8 8 Q9 6 10 8" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M18 6 Q19 4 20 6" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M5 13 Q6 11 7 13" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function IconMen({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="14" cy="10" r="5" stroke={color} strokeWidth="1.5"/>
      <path d="M7 26 Q7 20 14 20 Q21 20 21 26" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <path d="M10 13 Q11 15 14 15 Q17 15 18 13" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <path d="M10 8 Q12 6 14 6 Q16 6 18 8" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

function IconSkincare({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="14" cy="15" rx="7" ry="9" stroke={color} strokeWidth="1.5"/>
      <path d="M11 10 Q14 7 17 10" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
      <path d="M10 15 Q14 18 18 15" stroke={color} strokeWidth="1.2" strokeLinecap="round" fill="none"/>
      <circle cx="14" cy="6" r="1.5" stroke={color} strokeWidth="1.2"/>
    </svg>
  );
}

function IconMonsoon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 16 Q6 10 14 10 Q22 10 22 16" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
      <ellipse cx="14" cy="16" rx="8" ry="4" stroke={color} strokeWidth="1.5"/>
      <line x1="9" y1="20" x2="7" y2="25" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="14" y1="21" x2="13" y2="26" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <line x1="19" y1="20" x2="17" y2="25" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

function IconSale({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 14 L14 5 L23 14 L14 23 Z" stroke={color} strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
      <circle cx="10" cy="10" r="1.5" fill={color}/>
      <line x1="9" y1="19" x2="19" y2="9" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="18" cy="18" r="1.5" fill={color}/>
    </svg>
  );
}

function IconDefault({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="8" width="18" height="14" rx="3" stroke={color} strokeWidth="1.5"/>
      <path d="M10 8 L10 6 Q14 4 18 6 L18 8" stroke={color} strokeWidth="1.3" strokeLinecap="round" fill="none"/>
      <line x1="9" y1="14" x2="19" y2="14" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="9" y1="17" x2="15" y2="17" stroke={color} strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  );
}

function getCatIcon(slug: string, name: string, color: string): React.ReactElement {
  const s = slug.toLowerCase();
  const n = name.toLowerCase();
  if (s.includes("face") || s.includes("skin") || n.includes("face") || n.includes("skin")) return <IconFace color={color} />;
  if (s.includes("hair") || n.includes("hair")) return <IconHair color={color} />;
  if (s.includes("body") || s.includes("bath") || n.includes("body") || n.includes("bath")) return <IconBody color={color} />;
  if (s.includes("baby") || s.includes("mom") || n.includes("baby") || n.includes("mom")) return <IconBaby color={color} />;
  if (s.includes("makeup") || s.includes("lipstick") || n.includes("makeup") || n.includes("lip")) return <IconMakeup color={color} />;
  if (s.includes("fragrance") || s.includes("perfume") || n.includes("fragrance") || n.includes("perfume")) return <IconFragrance color={color} />;
  if (s.includes("men") || n.includes("men")) return <IconMen color={color} />;
  if (s.includes("monsoon") || s.includes("rain") || n.includes("monsoon")) return <IconMonsoon color={color} />;
  if (s.includes("sale") || s.includes("offer") || n.includes("sale") || n.includes("offer")) return <IconSale color={color} />;
  if (s.includes("serum") || s.includes("cream") || s.includes("lotion") || n.includes("serum") || n.includes("cream")) return <IconSkincare color={color} />;
  return <IconDefault color={color} />;
}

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

  // Only top-level (parent) categories from admin
  const tabs = categories.filter((c) => !c.parent_id);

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
          {/* Top row */}
          <div className="flex items-center gap-2 px-3 pt-3 pb-1">
            <button
              onClick={() => setDrawerOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center text-[#1D1D1D]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" strokeWidth={2} />
            </button>
            <div className="flex-1">
              <p className="text-[11px] font-medium text-[#727272] italic leading-none">Discover Our</p>
              <p className="text-[20px] font-extrabold text-[#1D1D1D] leading-tight">Goodness</p>
            </div>
            <Link
              to="/search"
              aria-label="Search"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#E0E0E0] bg-[#F7F7F7]"
            >
              <Search className="h-4.5 w-4.5 text-[#1D1D1D]" strokeWidth={2} />
            </Link>
          </div>

          {/* Category icon rail — only admin-added parent categories */}
          {tabs.length > 0 && (
            <div className="scrollbar-none flex overflow-x-auto border-b border-[#F0F0F0] bg-white">
              {tabs.map((tab) => {
                const isActive =
                  pathname === `/category/${tab.slug}` ||
                  pathname.startsWith(`/category/${tab.slug}/`);
                const color = isActive ? "#EC4899" : "#6B7280";
                return (
                  <Link
                    key={tab.id}
                    to="/category/$slug"
                    params={{ slug: tab.slug }}
                    className="group flex shrink-0 flex-col items-center gap-1 px-3 py-2 relative"
                  >
                    <span className="group-hover:[&_svg_*]:stroke-[#00AFEF] group-hover:[&_svg_circle[fill]]:fill-[#00AFEF] transition-all duration-150">
                      {getCatIcon(tab.slug, tab.name, color)}
                    </span>
                    <span
                      className={`text-[10px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                        isActive ? "text-[#EC4899]" : "text-[#6B7280] group-hover:text-[#00AFEF]"
                      }`}
                    >
                      {tab.name}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#EC4899] rounded-t-full" />
                    )}
                  </Link>
                );
              })}
            </div>
          )}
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
