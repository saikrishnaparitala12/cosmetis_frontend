import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Check, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { ProductGrid } from "@/features/products/components/ProductGrid";

export const Route = createFileRoute("/all-products")({
  head: () => ({ meta: [{ title: "All Products — Beauty Boutique" }] }),
  component: AllProductsPage,
});

const SORT_OPTIONS = [
  { label: "Recommended", value: "recommended" },
  { label: "Popularity", value: "popularity" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Newest", value: "newest" },
  { label: "Highest Rated", value: "rating" },
];
const PAGE_SIZE = 12;

function Checkbox({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={checked}
      className="flex w-full items-center gap-2 py-1 text-left"
    >
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${checked ? "border-[#00AEEF] bg-[#00AEEF] text-white" : "border-[#C4C4C4] bg-white"}`}
      >
        {checked && <Check className="h-3 w-3" />}
      </span>
      <span className="text-xs text-[#1D1D1D]">{label}</span>
    </button>
  );
}

function AllProductsPage() {
  const { data: allProducts = [] } = useQuery({
    queryKey: ["products", "all"],
    queryFn: commerceRepository.getProducts,
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: commerceRepository.getCategories,
  });
  const [sort, setSort] = useState("recommended");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [selectedSubcats, setSelectedSubcats] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filterOpen, setFilterOpen] = useState(false);

  const allColors = useMemo(
    () => [...new Set(allProducts.flatMap((product) => product.colors ?? []))],
    [allProducts],
  );
  const subcategories = useMemo(() => {
    const categorySlugs = new Set(selectedCats);
    if (categorySlugs.size === 0) return [];
    return [
      ...new Set(
        allProducts
          .filter((product) => categorySlugs.has(product.category ?? ""))
          .map((product) => product.subcategory)
          .filter((name): name is string => Boolean(name)),
      ),
    ];
  }, [allProducts, selectedCats]);

  const filtered = useMemo(() => {
    const categorySet = new Set(selectedCats);
    const subcategorySet = new Set(selectedSubcats);
    const colorSet = new Set(selectedColors);
    const results = allProducts.filter((product) => {
      if (categorySet.size && !categorySet.has(product.category ?? "")) return false;
      if (subcategorySet.size && !subcategorySet.has(product.subcategory ?? "")) return false;
      if (colorSet.size && !product.colors?.some((color) => colorSet.has(color))) return false;
      if ((product.sale_price ?? product.price ?? 0) > maxPrice) return false;
      if (minRating && (product.rating ?? 0) < minRating) return false;
      return true;
    });
    if (sort === "price_asc")
      results.sort((a, b) => (a.sale_price ?? a.price ?? 0) - (b.sale_price ?? b.price ?? 0));
    if (sort === "price_desc")
      results.sort((a, b) => (b.sale_price ?? b.price ?? 0) - (a.sale_price ?? a.price ?? 0));
    if (sort === "rating") results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (sort === "newest")
      results.sort((a, b) => Number(Boolean(b.tag === "New")) - Number(Boolean(a.tag === "New")));
    if (sort === "popularity")
      results.sort((a, b) => (b.reviews_count ?? 0) - (a.reviews_count ?? 0));
    return results;
  }, [allProducts, maxPrice, minRating, selectedCats, selectedColors, selectedSubcats, sort]);

  const visible = filtered.slice(0, visibleCount);
  const activeFilterCount =
    selectedCats.length +
    selectedSubcats.length +
    selectedColors.length +
    Number(minRating > 0) +
    Number(maxPrice < 5000);
  const clearAll = () => {
    setSelectedCats([]);
    setSelectedSubcats([]);
    setSelectedColors([]);
    setMinRating(0);
    setMaxPrice(5000);
    setVisibleCount(PAGE_SIZE);
  };
  const toggle = (values: string[], value: string, setter: (next: string[]) => void) => {
    setter(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
    setVisibleCount(PAGE_SIZE);
  };

  const filterContent = (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D]">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-[11px] font-bold text-[#E53935] hover:underline"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>
      <section>
        <h3 className="mb-2 text-xs font-bold text-[#1D1D1D]">Category</h3>
        {categories.map((category) => (
          <Checkbox
            key={category.id}
            label={category.name}
            checked={selectedCats.includes(category.slug)}
            onChange={() => {
              toggle(selectedCats, category.slug, setSelectedCats);
              setSelectedSubcats([]);
            }}
          />
        ))}
      </section>
      {subcategories.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-bold text-[#1D1D1D]">Sub Category</h3>
          {subcategories.map((subcategory) => (
            <Checkbox
              key={subcategory}
              label={subcategory}
              checked={selectedSubcats.includes(subcategory)}
              onChange={() => toggle(selectedSubcats, subcategory, setSelectedSubcats)}
            />
          ))}
        </section>
      )}
      {allColors.length > 0 && (
        <section>
          <h3 className="mb-2 text-xs font-bold text-[#1D1D1D]">Shop by Colour</h3>
          {allColors.map((color) => (
            <Checkbox
              key={color}
              label={color}
              checked={selectedColors.includes(color)}
              onChange={() => toggle(selectedColors, color, setSelectedColors)}
            />
          ))}
        </section>
      )}
      <section>
        <h3 className="mb-2 text-xs font-bold text-[#1D1D1D]">Maximum price</h3>
        <input
          aria-label="Maximum price"
          type="range"
          min={0}
          max={5000}
          step={100}
          value={maxPrice}
          onChange={(event) => {
            setMaxPrice(Number(event.target.value));
            setVisibleCount(PAGE_SIZE);
          }}
          className="w-full accent-[#00AEEF]"
        />
        <p className="mt-1 text-xs text-[#727272]">Up to ₹{maxPrice.toLocaleString("en-IN")}</p>
      </section>
      <section>
        <h3 className="mb-2 text-xs font-bold text-[#1D1D1D]">Rating</h3>
        {[4, 3].map((rating) => (
          <Checkbox
            key={rating}
            checked={minRating === rating}
            onChange={() => {
              setMinRating(minRating === rating ? 0 : rating);
              setVisibleCount(PAGE_SIZE);
            }}
            label={`${rating}★ & above`}
          />
        ))}
      </section>
    </div>
  );

  return (
    <div className="min-h-full bg-white pb-16 md:pb-8">
      <div className="mx-auto max-w-[1240px] px-4 py-4 md:px-6">
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1 text-xs text-[#727272]"
        >
          <Link to="/" className="hover:text-[#008BC3]">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#1D1D1D]">All Products</span>
        </nav>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#1D1D1D] md:text-2xl">All Products</h1>
            <p className="text-xs text-[#727272]">{filtered.length} products found for you</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="catalog-sort">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="hidden rounded-md border border-[#DADADA] bg-white px-3 py-2 text-xs text-[#1D1D1D] outline-none focus:border-[#00AEEF] md:block"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              className="relative flex items-center gap-1.5 rounded-md border border-[#DADADA] px-3 py-2 text-xs text-[#1D1D1D] hover:border-[#00AEEF]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter
              {activeFilterCount > 0 && (
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-[#00AEEF] px-1 text-[9px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="scrollbar-none mb-4 flex gap-2 overflow-x-auto md:hidden">
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setSort(option.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${sort === option.value ? "border-[#00AEEF] bg-[#00AEEF] text-white" : "border-[#DADADA] text-[#555]"}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="md:grid md:grid-cols-[220px_1fr] md:gap-6">
          <aside className="hidden md:block">
            <div className="sticky top-32 border border-[#E5E5E5] bg-white p-4">
              {filterContent}
            </div>
          </aside>
          <div>
            {filtered.length === 0 ? (
              <div className="bg-[#F6F7F7] px-4 py-16 text-center">
                <p className="text-sm font-semibold text-[#1D1D1D]">
                  No products match these filters.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 rounded-sm bg-[#00AEEF] px-6 py-2.5 text-xs font-bold text-white"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <ProductGrid products={visible} />
                {visible.length < filtered.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                      className="border border-[#00AEEF] px-8 py-2.5 text-xs font-bold text-[#008BC3] hover:bg-[#00AEEF] hover:text-white"
                    >
                      Load more ({filtered.length - visible.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {filterOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFilterOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
            className="absolute inset-y-0 right-0 flex w-[min(88vw,360px)] flex-col bg-white shadow-xl"
          >
            <header className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3">
              <h2 id="mobile-filter-title" className="text-sm font-bold text-[#1D1D1D]">
                Filter products
              </h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
                className="grid h-8 w-8 place-items-center text-[#727272]"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-4">{filterContent}</div>
            <footer className="border-t border-[#E5E5E5] p-4">
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="w-full bg-[#00AEEF] py-3 text-sm font-bold text-white"
              >
                Show {filtered.length} products
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
