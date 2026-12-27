import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";

export const Route = createFileRoute("/category/$slug")({
  component: CategoryPage,
});

const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Rating", value: "rating" },
  { label: "Newest", value: "newest" },
];

function CategoryPage() {
  const { slug } = Route.useParams();
  const [sort, setSort] = useState("relevance");
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);

  const cat = useQuery({
    queryKey: ["category", slug],
    queryFn: () => commerceRepository.getCategory(slug),
  });

  // Fetch all categories to find sub-categories of current category
  const allCats = useQuery({
    queryKey: ["categories"],
    queryFn: commerceRepository.getCategories,
  });

  const items = useQuery({
    queryKey: ["products", "category", slug],
    queryFn: () => commerceRepository.getProductsByCategory(slug),
  });

  // Sub-categories of the current category
  const subCategories = useMemo(() => {
    if (!cat.data || !allCats.data) return [];
    return allCats.data.filter((c) => c.parent_id === cat.data!.id);
  }, [cat.data, allCats.data]);

  // Parent category (if current is a sub-category)
  const parentCategory = useMemo(() => {
    if (!cat.data?.parent_id || !allCats.data) return null;
    return allCats.data.find((c) => c.id === cat.data!.parent_id) ?? null;
  }, [cat.data, allCats.data]);

  const sorted = useMemo(() => {
    const list = (items.data ?? []).filter(
      (p) =>
        (p.sale_price ?? p.price ?? 0) >= priceRange[0] &&
        (p.sale_price ?? p.price ?? 0) <= priceRange[1],
    );
    if (sort === "price_asc")
      return [...list].sort(
        (a, b) => (a.sale_price ?? a.price ?? 0) - (b.sale_price ?? b.price ?? 0),
      );
    if (sort === "price_desc")
      return [...list].sort(
        (a, b) => (b.sale_price ?? b.price ?? 0) - (a.sale_price ?? a.price ?? 0),
      );
    if (sort === "rating") return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return list;
  }, [items.data, sort, priceRange]);

  return (
    <div className="bg-white min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-1 text-xs text-[#727272] flex-wrap">
          <Link to="/" className="hover:text-[#00AFEF]">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/categories" className="hover:text-[#00AFEF]">
            Categories
          </Link>
          {parentCategory && (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link
                to="/category/$slug"
                params={{ slug: parentCategory.slug }}
                className="hover:text-[#00AFEF]"
              >
                {parentCategory.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#1D1D1D] capitalize">{cat.data?.name ?? slug}</span>
        </nav>

        {/* Sub-categories rail — shown when current category has children */}
        {subCategories.length > 0 && (
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold text-[#1D1D1D]">Shop by {cat.data?.name}</p>
            </div>
            <div className="scrollbar-none -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 md:grid md:grid-cols-8 md:overflow-visible lg:grid-cols-10">
              {subCategories.map((sub) => (
                <Link
                  key={sub.id}
                  to="/category/$slug"
                  params={{ slug: sub.slug }}
                  className="group flex w-[78px] shrink-0 flex-col items-center gap-1.5 rounded-xl border border-transparent bg-white px-2 py-2 transition-all hover:border-[#E6E8E7] hover:bg-[#F7F9F5] md:w-auto"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#F1F7ED] transition-transform group-hover:-rotate-3 group-hover:scale-105">
                    <CategorySketchIcon slug={sub.slug} name={sub.name} />
                  </span>
                  <span className="text-[10px] font-semibold text-[#1D1D1D] text-center leading-tight">
                    {sub.name}
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-4 border-b border-[#F0F0F0]" />
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-[#1D1D1D] md:text-2xl capitalize">
              {cat.data?.name ?? slug}
            </h1>
            <p className="text-xs text-[#727272]">{sorted.length} products</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="hidden md:block rounded-lg border border-[#E6E8E7] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1D] outline-none focus:border-[#00AFEF]"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              onClick={() => setFilterOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-[#E6E8E7] px-3 py-2 text-xs font-medium text-[#1D1D1D] hover:border-[#00AFEF]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter & Sort
            </button>
          </div>
        </div>

        {/* Sort pills — mobile */}
        <div className="scrollbar-none mb-4 flex gap-2 overflow-x-auto md:hidden">
          {SORT_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => setSort(o.value)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${sort === o.value ? "border-[#00AFEF] bg-[#00AFEF] text-white" : "border-[#E6E8E7] bg-white text-[#727272]"}`}
            >
              {o.label}
            </button>
          ))}
        </div>

        <ProductGrid products={sorted} />
      </div>

      {/* Filter drawer */}
      {filterOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFilterOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E6E8E7] px-4 py-3">
              <h3 className="text-sm font-bold text-[#1D1D1D]">Filter & Sort</h3>
              <button
                onClick={() => setFilterOpen(false)}
                className="grid h-8 w-8 place-items-center text-[#727272]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
              <div>
                <p className="mb-2 text-xs font-bold text-[#1D1D1D]">Sort By</p>
                <div className="flex flex-col gap-1.5">
                  {SORT_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      onClick={() => setSort(o.value)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${sort === o.value ? "border-[#00AFEF] bg-[#EBF5FF] text-[#00AFEF]" : "border-[#E6E8E7] text-[#727272]"}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-bold text-[#1D1D1D]">Price Range</p>
                <p className="text-xs text-[#727272] mb-2">
                  ₹{priceRange[0]} – ₹{priceRange[1]}
                </p>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={100}
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-full accent-[#00AFEF]"
                />
              </div>
            </div>
            <div className="border-t border-[#E6E8E7] p-4">
              <button
                onClick={() => setFilterOpen(false)}
                className="w-full rounded-xl bg-[#00AFEF] py-3 text-sm font-bold text-white"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
