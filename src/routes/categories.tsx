import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { categoriesApi } from "@/lib/api";
import type { Category } from "@/lib/api";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "All Categories — Beauty Boutique" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: tree = [] } = useQuery({
    queryKey: ["categories", "tree"],
    queryFn: categoriesApi.getTree,
  });

  const [activeParent, setActiveParent] = useState<string | null>(null);

  const selected = activeParent
    ? tree.find((c) => c.id === activeParent) ?? tree[0]
    : tree[0];

  return (
    <div className="flex flex-col bg-white min-h-full">
      <div className="sticky top-0 z-30 bg-white border-b border-[#E6E8E7] shadow-sm px-4 py-3 md:px-6">
        <h1 className="text-base font-extrabold text-[#1D1D1D] md:text-xl">All Categories</h1>
        <p className="text-[11px] text-[#727272] mt-0.5">{tree.length} categories</p>
      </div>

      {/* ── Mobile: left rail + right sub-grid (Mamaearth style) ── */}
      <div className="flex md:hidden flex-1 min-h-0">
        {/* Left parent rail */}
        <div className="w-[90px] shrink-0 border-r border-[#F0F0F0] bg-[#FAFAFA] overflow-y-auto">
          {tree.map((cat) => {
            const isActive = (activeParent ?? tree[0]?.id) === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveParent(cat.id)}
                className={`w-full flex flex-col items-center gap-1.5 px-2 py-3 border-l-[3px] transition-colors ${
                  isActive
                    ? "border-[#00AFEF] bg-white"
                    : "border-transparent hover:bg-white"
                }`}
              >
                <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5]">
                  {cat.image && (
                    <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                  )}
                </span>
                <span className={`text-[10px] font-semibold text-center leading-tight ${isActive ? "text-[#00AFEF]" : "text-[#1D1D1D]"}`}>
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right sub-category grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {selected && (
            <>
              {/* View all link for parent */}
              <Link
                to="/category/$slug"
                params={{ slug: selected.slug }}
                className="mb-3 flex items-center justify-between rounded-xl bg-[#EBF5FF] px-3 py-2"
              >
                <span className="text-xs font-bold text-[#00AFEF]">View All {selected.name}</span>
                <ChevronRight className="h-4 w-4 text-[#00AFEF]" />
              </Link>

              {selected.sub_categories && selected.sub_categories.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {selected.sub_categories.map((sub) => (
                    <Link
                      key={sub.id}
                      to="/category/$slug"
                      params={{ slug: sub.slug }}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-[#F0F0F0] bg-white p-2 hover:border-[#00AFEF] transition-colors"
                    >
                      <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5]">
                        {sub.image && (
                          <img src={sub.image} alt={sub.name} className="h-full w-full object-cover" loading="lazy" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold text-[#1D1D1D] text-center leading-tight">
                        {sub.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#727272] text-center py-6">No sub-categories</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Desktop: accordion-style category sections ── */}
      <div className="hidden md:block mx-auto w-full max-w-7xl px-6 py-6">
        <div className="flex flex-col gap-8">
          {tree.map((cat) => (
            <div key={cat.id}>
              {/* Parent header */}
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {cat.image && (
                    <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5]">
                      <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                    </span>
                  )}
                  <h2 className="text-base font-extrabold text-[#1D1D1D]">{cat.name}</h2>
                </div>
                <Link
                  to="/category/$slug"
                  params={{ slug: cat.slug }}
                  className="flex items-center gap-0.5 text-xs font-semibold text-[#00AFEF] hover:underline"
                >
                  View All <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Sub-categories grid */}
              {cat.sub_categories && cat.sub_categories.length > 0 ? (
                <div className="grid grid-cols-6 gap-3 lg:grid-cols-8">
                  {cat.sub_categories.map((sub) => (
                    <Link
                      key={sub.id}
                      to="/category/$slug"
                      params={{ slug: sub.slug }}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E6E8E7] bg-white p-2.5 hover:border-[#00AFEF] hover:shadow-sm transition-all group"
                    >
                      <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5] transition-transform group-hover:scale-105">
                        {sub.image && (
                          <img src={sub.image} alt={sub.name} className="h-full w-full object-cover" loading="lazy" />
                        )}
                      </span>
                      <span className="text-[10px] font-semibold text-[#1D1D1D] text-center leading-tight">
                        {sub.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                /* No sub-categories — show the parent itself as a card */
                <div className="grid grid-cols-6 gap-3 lg:grid-cols-8">
                  <Link
                    to="/category/$slug"
                    params={{ slug: cat.slug }}
                    className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E6E8E7] bg-white p-2.5 hover:border-[#00AFEF] hover:shadow-sm transition-all group"
                  >
                    <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-[#F5F5F5] transition-transform group-hover:scale-105">
                      {cat.image && (
                        <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" loading="lazy" />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-[#1D1D1D] text-center leading-tight">
                      {cat.name}
                    </span>
                  </Link>
                </div>
              )}

              <div className="mt-6 border-b border-[#F0F0F0]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
