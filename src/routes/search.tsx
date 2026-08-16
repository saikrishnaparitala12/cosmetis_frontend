import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search as SearchIcon, X, TrendingUp } from "lucide-react";
import { productsApi, categoriesApi } from "@/lib/api";
import { ProductGrid } from "@/features/products/components/ProductGrid";

const TRENDING = ["Face Wash", "Sunscreen", "Hair Oil", "Shampoo", "Serum", "Lip Balm", "Moisturizer", "Vitamin C"];

export const Route = createFileRoute("/search")({
  component: SearchPage,
});

function SearchPage() {
  const [q, setQ] = useState("");
  const { data = [] } = useQuery({
    queryKey: ["search", q],
    queryFn: () => (q ? productsApi.search(q) : productsApi.getAll()),
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesApi.getAll,
  });

  return (
    <div className="flex flex-col bg-white min-h-full">
      {/* Search Bar */}
      <div className="sticky top-0 z-30 bg-white border-b border-[#E6E8E7] p-3 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <div className="flex h-11 items-center gap-2 rounded-xl border border-[#E6E8E7] bg-[#F5F5F5] px-3 focus-within:border-[#00AFEF] focus-within:bg-white transition-colors">
            <SearchIcon className="h-4 w-4 text-[#727272] shrink-0" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search for Ubtan, Face Wash, Shampoo..."
              className="flex-1 bg-transparent text-sm text-[#1D1D1D] outline-none placeholder:text-[#727272]"
            />
            {q && (
              <button onClick={() => setQ("")} className="text-[#727272] hover:text-[#1D1D1D]">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl p-4 md:px-6">
        {!q ? (
          <>
            {/* Trending searches */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-[#F04438]" />
                <h2 className="text-sm font-bold text-[#1D1D1D]">Trending Searches</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRENDING.map((t) => (
                  <button
                    key={t}
                    onClick={() => setQ(t)}
                    className="rounded-full border border-[#00AFEF] bg-[#F0FFFC] px-3 py-1.5 text-xs font-medium text-[#00AFEF] hover:bg-[#00AFEF] hover:text-white transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Browse categories */}
            <div className="mb-6">
              <h2 className="mb-3 text-sm font-bold text-[#1D1D1D]">Browse Categories</h2>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                {categories.slice(0, 8).map((c) => (
                  <Link
                    key={c.id}
                    to="/category/$slug"
                    params={{ slug: c.slug }}
                    className="flex flex-col items-center gap-1 group"
                  >
                    <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl border border-[#E6E8E7] bg-[#F5F5F5] transition-transform group-hover:scale-105">
                      {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover" loading="lazy" />}
                    </span>
                    <span className="text-center text-[10px] font-semibold text-[#1D1D1D] leading-tight">{c.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <h2 className="mb-3 text-sm font-bold text-[#1D1D1D]">All Products</h2>
            <ProductGrid products={data} />
          </>
        ) : (
          <>
            <p className="mb-4 text-xs text-[#727272]">
              {data.length} results for "<span className="font-semibold text-[#1D1D1D]">{q}</span>"
            </p>
            {data.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <SearchIcon className="h-12 w-12 text-[#C4C4C4]" />
                <p className="text-sm font-semibold text-[#1D1D1D]">No results found for "{q}"</p>
                <p className="text-xs text-[#727272]">Try different keywords or browse categories</p>
                <button onClick={() => setQ("")} className="rounded-full bg-[#00AFEF] px-5 py-2 text-xs font-bold text-white">
                  Clear Search
                </button>
              </div>
            ) : (
              <ProductGrid products={data} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
