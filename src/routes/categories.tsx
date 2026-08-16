import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { categoriesApi } from "@/lib/api";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "All Categories — Mamaearth" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesApi.getAll,
  });

  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return categories;
    return categories.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, categories]);

  return (
    <div className="flex flex-col bg-white min-h-full">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-[#E6E8E7] shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-3 md:px-6">
          <h1 className="text-base font-extrabold text-[#1D1D1D] md:text-xl">All Categories</h1>
          <p className="text-[11px] text-[#727272] mt-0.5">{filtered.length} categories</p>
        </div>

        {/* Category filter pills */}
        {categories.length > 0 && (
          <div className="scrollbar-none flex overflow-x-auto px-3 pb-2 gap-2 mx-auto max-w-7xl md:px-6">
            <button
              onClick={() => setSearch("")}
              className={`shrink-0 h-7 px-3 rounded-full text-[11px] font-bold border transition-colors ${
                !search
                  ? "bg-[#00AFEF] text-white border-[#00AFEF]"
                  : "bg-white text-[#727272] border-[#E6E8E7] hover:border-[#00AFEF] hover:text-[#00AFEF]"
              }`}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSearch(search === c.name ? "" : c.name)}
                className={`shrink-0 flex items-center gap-1.5 h-7 px-3 rounded-full text-[11px] font-bold border transition-colors ${
                  search === c.name
                    ? "bg-[#00AFEF] text-white border-[#00AFEF]"
                    : "bg-white text-[#1D1D1D] border-[#E6E8E7] hover:border-[#00AFEF] hover:text-[#00AFEF]"
                }`}
              >
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.name}
                    className="h-4 w-4 rounded-full object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                )}
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category grid */}
      <div className="mx-auto w-full max-w-7xl px-4 py-4 md:px-6">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {filtered.map((c) => (
              <Link
                key={c.id}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E6E8E7] bg-white p-2.5 hover:border-[#00AFEF] hover:shadow-sm transition-all group"
              >
                <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5] transition-transform group-hover:scale-105">
                  {c.image && (
                    <img src={c.image} alt={c.name} className="h-full w-full object-cover" loading="lazy" />
                  )}
                </span>
                <span className="text-[10px] font-semibold text-[#1D1D1D] text-center leading-tight">
                  {c.name}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-[#727272] py-10">No categories found</p>
        )}
      </div>
    </div>
  );
}
