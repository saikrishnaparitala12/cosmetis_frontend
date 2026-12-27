import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";
import { useCart } from "@/contexts/CartContext";
import { commerceRepository } from "@/demo/commerceRepository";
import {
  HOME_ANNOUNCEMENTS,
  HOME_NAV_CATEGORIES,
  HOME_SUBCATEGORY_ROUTES,
} from "@/data/homepageData";

function HeaderSearch() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (value) navigate({ to: "/search", search: { q: value } });
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="mx-auto flex h-10 w-full max-w-[520px] items-center rounded-md border border-[#D6D6D6] bg-white px-3 focus-within:border-[#00AEEF]"
    >
      <Search className="h-4 w-4 shrink-0 text-[#4F4F4F]" />
      <label htmlFor="header-search" className="sr-only">
        Search products, ingredients or concerns
      </label>
      <input
        id="header-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by products, ingredients or concerns..."
        className="ml-2 min-w-0 flex-1 bg-transparent text-xs text-[#1D1D1D] outline-none placeholder:text-[#777777]"
      />
      <button
        type="submit"
        className="ml-2 rounded-sm bg-[#00AEEF] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#008BC3]"
      >
        Search
      </button>
    </form>
  );
}

function MegaMenu({ category }: { category: (typeof HOME_NAV_CATEGORIES)[number] }) {
  const [open, setOpen] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  if (!category.children.length) {
    return (
      <a
        href={category.route}
        className="shrink-0 border-b-2 border-transparent px-2 py-1.5 text-sm font-semibold text-[#1D1D1D] transition hover:border-[#00AEEF] hover:text-[#008BC3]"
      >
        {category.label}
      </a>
    );
  }
  return (
    <div
      className="relative shrink-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinnedOpen) setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          setPinnedOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={`category-menu-${category.id}`}
        aria-label={`${category.label} categories`}
        onClick={() => {
          const next = !pinnedOpen;
          setPinnedOpen(next);
          setOpen(next);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            setPinnedOpen(false);
          }
        }}
        className={`flex items-center gap-1 border-b-2 px-2 py-1.5 text-sm font-semibold transition ${open ? "border-[#00AEEF] text-[#008BC3]" : "border-transparent text-[#1D1D1D] hover:text-[#008BC3]"}`}
      >
        {category.label}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          id={`category-menu-${category.id}`}
          role="menu"
          aria-label={`${category.label} categories`}
          className="absolute left-0 top-full z-50 min-w-[280px] rounded-b-xl border border-[#E1E1E1] bg-white p-3 shadow-xl"
        >
          <a
            role="menuitem"
            href={category.route}
            onClick={() => {
              setOpen(false);
              setPinnedOpen(false);
            }}
            className="mb-1 block rounded-lg border-b border-[#E6E8E7] px-3 py-3 text-sm font-bold text-[#008BC3] hover:bg-[#F6F7F7]"
          >
            Shop all {category.label}
          </a>
          {category.children.map((child) => (
            <a
              key={child}
              role="menuitem"
              href={HOME_SUBCATEGORY_ROUTES[child] ?? category.route}
              onClick={() => {
                setOpen(false);
                setPinnedOpen(false);
              }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1D1D1D] hover:bg-[#F1F7ED] hover:text-[#008BC3]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F7F9F5]">
                <CategorySketchIcon
                  slug={child.toLowerCase().replaceAll(" ", "-")}
                  name={child}
                  color="#4D6250"
                  size={28}
                />
              </span>
              {child}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function MobileHeader() {
  const { count, wishlist, openCartDrawer } = useCart();
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const announcements = siteContent?.announcement_bar?.length
    ? siteContent.announcement_bar
    : HOME_ANNOUNCEMENTS;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [offerIndex, setOfferIndex] = useState(0);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setOfferIndex((index) => (index + 1) % announcements.length),
      4500,
    );
    return () => window.clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    if (!drawerOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [drawerOpen]);

  if (isAdmin) return null;

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_4px_rgba(0,0,0,.1)]">
        <div className="bg-[#00AEEF] text-white">
          <div
            aria-live="polite"
            className="mx-auto flex h-7 max-w-[1280px] items-center justify-center px-3 text-center text-[10px] font-semibold sm:text-[11px]"
          >
            {announcements[offerIndex % announcements.length]}
          </div>
        </div>

        <div className="mx-auto flex h-[60px] max-w-[1280px] items-center gap-2 px-3 sm:px-4 md:h-[72px] md:gap-4 lg:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="grid h-9 w-8 shrink-0 place-items-center text-[#1D1D1D] md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link to="/" aria-label="Beauty Boutique home" className="shrink-0">
            <span className="block whitespace-nowrap text-[17px] font-extrabold tracking-tight text-[#00AEEF] sm:text-[19px] md:text-[21px]">
              Beauty Boutique
            </span>
          </Link>
          <div className="hidden min-w-0 flex-1 md:block">
            <HeaderSearch />
          </div>
          <div
            role="group"
            aria-label="Quick shopping links"
            className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1 md:hidden"
          >
            <Link
              to="/search"
              search={{ q: "" }}
              aria-label="Search"
              className="grid h-9 w-8 place-items-center text-[#1D1D1D]"
            >
              <Search className="h-[19px] w-[19px]" />
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist${wishlist.length ? `, ${wishlist.length} items` : ""}`}
              className="relative flex h-9 w-8 items-center justify-center text-[#1D1D1D] hover:text-[#008BC3]"
            >
              <Heart className="h-6 w-6" strokeWidth={1.7} />
              {wishlist.length > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#E53935] px-1 text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Cart${count ? `, ${count} items` : ""}`}
              className="relative flex h-9 w-8 items-center justify-center text-[#1D1D1D] hover:text-[#008BC3]"
            >
              <ShoppingBag className="h-6 w-6" strokeWidth={1.7} />
              {count > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#E53935] px-1 text-[9px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>

          <nav
            aria-label="Account and shopping"
            className="ml-auto hidden shrink-0 items-center gap-3 md:flex md:gap-4 lg:gap-5"
          >
            <Link
              to="/account"
              aria-label="My account"
              className="hidden h-12 min-w-[78px] flex-col items-center justify-center gap-0.5 text-[#1D1D1D] hover:text-[#008BC3] md:flex"
            >
              <User className="h-6 w-6" strokeWidth={1.7} />
              <span className="text-[9px] font-medium">My Account</span>
            </Link>
            <Link
              to="/wishlist"
              aria-label={`Wishlist${wishlist.length ? `, ${wishlist.length} items` : ""}`}
              className="relative flex h-9 w-8 items-center justify-center text-[#1D1D1D] hover:text-[#008BC3] md:h-12 md:w-[72px] md:flex-col md:gap-0.5"
            >
              <Heart className="h-6 w-6" strokeWidth={1.7} />
              <span className="hidden text-[9px] font-medium md:block">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#E53935] px-1 text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={`Cart${count ? `, ${count} items` : ""}`}
              className="relative flex h-9 w-8 items-center justify-center text-[#1D1D1D] hover:text-[#008BC3] md:h-12 md:w-[72px] md:flex-col md:gap-0.5"
            >
              <ShoppingBag className="h-6 w-6" strokeWidth={1.7} />
              <span className="hidden text-[9px] font-medium md:block">Cart {count}</span>
              {count > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-[#E53935] px-1 text-[9px] font-bold text-white md:hidden">
                  {count}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div className="hidden border-t border-[#E5E5E5] md:block">
          <nav
            aria-label="Shop categories"
            className="mx-auto flex min-h-10 max-w-[1280px] flex-wrap items-center gap-0.5 overflow-visible px-3 py-0.5 lg:px-6"
          >
            {HOME_NAV_CATEGORIES.map((category) => (
              <MegaMenu key={category.id} category={category} />
            ))}
            <Link
              to="/categories"
              className="ml-auto shrink-0 px-2 py-1.5 text-sm font-semibold text-[#1D1D1D] hover:text-[#008BC3]"
            >
              All Categories
            </Link>
          </nav>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/45"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            className="absolute inset-y-0 left-0 flex w-[min(86vw,350px)] flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-4">
              <h2 id="mobile-menu-title" className="text-base font-extrabold text-[#00AEEF]">
                Beauty Boutique
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#F6F7F7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3">
              <div className="mb-3 grid grid-cols-2 gap-2">
                <Link
                  to="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-md bg-[#F6F7F7] px-3 py-3 text-xs font-semibold text-[#1D1D1D]"
                >
                  <Home className="h-4 w-4 text-[#00AEEF]" />
                  Home
                </Link>
                <Link
                  to="/categories"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-md bg-[#F6F7F7] px-3 py-3 text-xs font-semibold text-[#1D1D1D]"
                >
                  <LayoutGrid className="h-4 w-4 text-[#00AEEF]" />
                  All categories
                </Link>
                <Link
                  to="/search"
                  search={{ q: "" }}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-md bg-[#F6F7F7] px-3 py-3 text-xs font-semibold text-[#1D1D1D]"
                >
                  <Search className="h-4 w-4 text-[#00AEEF]" />
                  Search
                </Link>
                <Link
                  to="/account"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-md bg-[#F6F7F7] px-3 py-3 text-xs font-semibold text-[#1D1D1D]"
                >
                  <User className="h-4 w-4 text-[#00AEEF]" />
                  My Account
                </Link>
              </div>
              <h3 className="mb-2 mt-5 px-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#555555]">
                Shop by category
              </h3>
              {HOME_NAV_CATEGORIES.map((category) => (
                <div key={category.id} className="border-b border-[#EEEEEE]">
                  <a
                    href={category.route}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between py-3 text-sm font-semibold text-[#1D1D1D] hover:text-[#008BC3]"
                  >
                    {category.label}
                    <ChevronRight className="h-4 w-4 text-[#777777]" />
                  </a>
                  {category.children.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pb-3">
                      {category.children.map((child) => (
                        <a
                          key={child}
                          href={HOME_SUBCATEGORY_ROUTES[child] ?? category.route}
                          onClick={() => setDrawerOpen(false)}
                          className="text-[11px] text-[#555555] hover:text-[#008BC3]"
                        >
                          {child}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
