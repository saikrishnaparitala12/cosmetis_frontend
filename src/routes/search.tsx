import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X } from "lucide-react";
import { categoriesApi, productsApi } from "@/lib/api";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
  }),
  head: () => ({ meta: [{ title: "Search Products — Beauty Boutique" }] }),
  component: SearchPage,
});

function SearchPage() {
  const navigate = useNavigate();
  const { q: urlQuery } = Route.useSearch();
  const [query, setQuery] = useState(urlQuery);
  const [debounced, setDebounced] = useState(urlQuery.trim());
  const categoriesQuery = useQuery({ queryKey: ["categories"], queryFn: categoriesApi.getAll });
  const productsQuery = useQuery({
    queryKey: ["store-search", debounced],
    queryFn: () => (debounced ? productsApi.search(debounced) : productsApi.getAll()),
  });

  useEffect(() => {
    setQuery(urlQuery);
    setDebounced(urlQuery.trim());
  }, [urlQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ to: "/search", search: { q: query.trim() } });
  }

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  return (
    <div className="min-h-full bg-white">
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
            className="flex h-12 max-w-2xl items-center gap-2 rounded-xl border border-[#DDE5DA] bg-white px-3 focus-within:border-[#00AFEF] focus-within:ring-2 focus-within:ring-[#00AFEF]/15"
          >
            <SearchIcon className="h-4 w-4 shrink-0 text-[#6F796D]" />
            <label className="sr-only" htmlFor="store-search">
              Search products
            </label>
            <input
              id="store-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products, brands or categories"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#293329] outline-none placeholder:text-[#8A9387]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setDebounced("");
                  navigate({ to: "/search", search: { q: "" } });
                }}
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
          </form>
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
