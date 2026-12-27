import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X, TrendingUp, Clock, ArrowRight } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { RECENT_SEARCHES_KEY, TRENDING_SEARCHES } from "@/demo/content";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({ meta: [{ title: "Search Products — Beauty Boutique" }] }),
  component: SearchPage,
});

function readRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    return value ? (JSON.parse(value) as string[]) : [];
  } catch {
    return [];
  }
}

function writeRecentSearch(query: string) {
  if (typeof window === "undefined" || !query.trim()) return;
  const next = [query.trim(), ...readRecentSearches().filter((item) => item !== query)].slice(0, 6);
  window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
}

function SearchPage() {
  const navigate = useNavigate();
  const { q: urlQuery } = Route.useSearch();
  const [query, setQuery] = useState(urlQuery);
  const [debounced, setDebounced] = useState(urlQuery.trim());
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: commerceRepository.getCategories,
  });
  const productsQuery = useQuery({
    queryKey: ["store-search", debounced],
    queryFn: () =>
      debounced ? commerceRepository.searchProducts(debounced) : commerceRepository.getProducts(),
  });
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const trendingSearches = siteContent?.trending_searches?.length
    ? siteContent.trending_searches
    : TRENDING_SEARCHES;

  useEffect(() => {
    setRecent(readRecentSearches());
  }, []);

  useEffect(() => {
    setQuery(urlQuery);
    setDebounced(urlQuery.trim());
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debounced]);

  function navigateToSearch(value: string) {
    writeRecentSearch(value);
    setQuery(value);
    setFocused(false);
    navigate({ to: "/search", search: { q: value } });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateToSearch(query.trim() || "");
  }

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const suggestionProducts = debounced ? products.slice(0, 6) : [];
  const showDropdown =
    focused && Boolean(debounced) && !productsQuery.isLoading && productsQuery.isSuccess;
  const categoryHints = debounced
    ? categories
        .filter((category) => category.name.toLowerCase().includes(debounced.toLowerCase()))
        .slice(0, 4)
    : [];

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, suggestionProducts.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, -1));
    } else if (event.key === "Enter") {
      if (activeIndex >= 0 && suggestionProducts[activeIndex]) {
        event.preventDefault();
        writeRecentSearch(suggestionProducts[activeIndex].name);
        setFocused(false);
        navigate({ to: "/product/$id", params: { id: suggestionProducts[activeIndex].id } });
      }
    } else if (event.key === "Escape") {
      setFocused(false);
    }
  }

  function clearSearch() {
    setQuery("");
    setDebounced("");
    setFocused(false);
    navigate({ to: "/search", search: { q: "" } });
  }

  return (
    <div
      className="min-h-full bg-white"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="border-b border-[#E8ECE6] bg-[#F8FAF7] px-4 py-5 md:py-8">
        <div className="mx-auto max-w-7xl">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#638250]">
            Beauty Boutique
          </p>
          <h1 className="mb-4 text-xl font-bold tracking-tight text-[#293329] md:text-3xl">
            Find something for your routine
          </h1>
          <form
            onSubmit={submit}
            role="search"
            className="relative flex h-12 max-w-2xl items-center gap-2 rounded-xl border border-[#DDE5DA] bg-white px-3 focus-within:border-[#00AFEF] focus-within:ring-2 focus-within:ring-[#00AFEF]/15"
          >
            <SearchIcon className="h-4 w-4 shrink-0 text-[#6F796D]" />
            <label className="sr-only" htmlFor="store-search">
              Search products
            </label>
            <input
              id="store-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setFocused(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search products by name, ingredient or benefit"
              autoComplete="off"
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls="search-suggestions"
              aria-autocomplete="list"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#293329] outline-none placeholder:text-[#8A9387]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clearSearch}
                className="grid h-8 w-8 place-items-center rounded-full text-[#687166] hover:bg-[#F1F5EF]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-[#00AFEF] px-4 py-2 text-xs font-bold text-white hover:bg-[#008FC2]"
            >
              Search
            </button>

            {showDropdown && (
              <div
                id="search-suggestions"
                role="listbox"
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-[#DDE5DA] bg-white shadow-lg"
              >
                {suggestionProducts.map((product, index) => (
                  <button
                    key={product.id}
                    type="button"
                    role="option"
                    aria-selected={activeIndex === index}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      writeRecentSearch(product.name);
                      setFocused(false);
                      navigate({ to: "/product/$id", params: { id: product.id } });
                    }}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${activeIndex === index ? "bg-[#F1F5EF]" : "bg-white"}`}
                  >
                    {product.images?.[0] && (
                      <img
                        src={product.images[0]}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-md object-cover bg-[#F3F5F2]"
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[#293329]">
                        {product.name}
                      </span>
                      <span className="block text-[10px] text-[#737373] capitalize">
                        {product.subcategory} · ₹{product.sale_price ?? product.price ?? 0}
                      </span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#93A08F]" />
                  </button>
                ))}
                {categoryHints.length > 0 && (
                  <div className="border-t border-[#EEF1ED] px-3 py-1.5">
                    {categoryHints.map((category) => (
                      <Link
                        key={category.id}
                        to="/category/$slug"
                        params={{ slug: category.slug }}
                        onClick={() => setFocused(false)}
                        className="flex items-center gap-2 rounded-md px-1 py-1.5 text-[11px] font-semibold text-[#4D6250] hover:bg-[#F1F5EF]"
                      >
                        <CategorySketchIcon
                          slug={category.slug}
                          name={category.name}
                          color="#4D6250"
                        />
                        Shop {category.name}
                      </Link>
                    ))}
                  </div>
                )}
                {suggestionProducts.length === 0 && (
                  <p className="px-3 py-4 text-center text-xs text-[#737373]">
                    No suggestions for “{debounced}”. Press Search to see all matches.
                  </p>
                )}
              </div>
            )}
          </form>

          {(recent.length > 0 || !debounced) && (
            <div className="mt-4 flex max-w-2xl flex-wrap items-center gap-2 text-[11px]">
              {recent.length > 0 && (
                <span className="flex items-center gap-1 font-semibold text-[#4D6250]">
                  <Clock className="h-3 w-3" /> Recent:
                </span>
              )}
              {recent.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigateToSearch(term)}
                  className="rounded-full border border-[#DDE5DA] bg-white px-3 py-1 font-medium text-[#556159] hover:border-[#00AFEF] hover:text-[#008FC2]"
                >
                  {term}
                </button>
              ))}
              {!debounced && (
                <span className="flex items-center gap-1 font-semibold text-[#4D6250]">
                  <TrendingUp className="h-3 w-3" /> Trending:
                </span>
              )}
              {!debounced &&
                trendingSearches.slice(0, 6).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => navigateToSearch(term)}
                    className="rounded-full border border-[#EBEDE9] bg-[#F6F8F4] px-3 py-1 font-medium text-[#556159] hover:border-[#00AFEF] hover:text-[#008FC2]"
                  >
                    {term}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-5 md:px-6 md:py-8">
        {!query.trim() && categories.length > 0 && (
          <section className="mb-7">
            <h2 className="mb-3 text-sm font-bold text-[#2F382E] md:text-base">
              Browse by category
            </h2>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
              {categories.slice(0, 8).map((category) => (
                <Link
                  key={category.id}
                  to="/category/$slug"
                  params={{ slug: category.slug }}
                  className="group flex flex-col items-center gap-2 rounded-xl px-1 py-2 text-center"
                >
                  <span className="grid h-[58px] w-[58px] place-items-center rounded-full border border-[#E5EAE1] bg-[#F8FAF6] transition group-hover:border-[#00AFEF] group-hover:bg-[#F1FAFD]">
                    <CategorySketchIcon slug={category.slug} name={category.name} color="#4D6250" />
                  </span>
                  <span className="text-[10px] font-semibold leading-tight text-[#394339] group-hover:text-[#008FC2]">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#2F382E] md:text-base">
              {debounced ? `Results for “${debounced}”` : "Products"}
            </h2>
            {!productsQuery.isPending && !productsQuery.isError && (
              <p className="mt-1 text-[11px] text-[#737373]">
                {products.length} {products.length === 1 ? "product" : "products"}
              </p>
            )}
          </div>
        </div>

        {productsQuery.isPending ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="aspect-[.72] animate-pulse rounded-xl bg-[#F3F5F2]" />
            ))}
          </div>
        ) : productsQuery.isError ? (
          <div role="status" className="rounded-2xl bg-[#F7F8F6] px-4 py-12 text-center">
            <p className="text-sm font-semibold text-[#384238]">
              Search is temporarily unavailable.
            </p>
            <p className="mt-1 text-xs text-[#737373]">Please try again in a moment.</p>
          </div>
        ) : products.length ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-2xl bg-[#F7F8F6] px-4 py-12 text-center">
            <SearchIcon className="mx-auto h-8 w-8 text-[#93A08F]" />
            <p className="mt-3 text-sm font-semibold text-[#384238]">No matching products found.</p>
            <p className="mt-1 text-xs text-[#737373]">
              Try a different term or browse the categories above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
