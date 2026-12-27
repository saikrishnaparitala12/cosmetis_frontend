import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import type { Category } from "@/lib/api";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "All Categories — Beauty Boutique" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: tree = [] } = useQuery({
    queryKey: ["categories", "tree"],
    queryFn: commerceRepository.getCategoryTree,
  });

  const [activeParent, setActiveParent] = useState<string | null>(null);

  const selected = activeParent ? (tree.find((c) => c.id === activeParent) ?? tree[0]) : tree[0];

  return (
    <div className="flex flex-col bg-white min-h-full">
      <div className="sticky top-0 z-30 border-b border-[#E6E8E7] bg-white px-4 py-3 shadow-sm md:px-6">
        <h1 className="text-lg font-extrabold text-[#1D1D1D] md:text-2xl">All Categories</h1>
        <p className="mt-0.5 text-xs text-[#727272]">{tree.length} categories</p>
      </div>

      {/* ── Mobile category browser ── */}
      <div className="flex md:hidden flex-1 min-h-0">
        {/* Left parent rail */}
        <div className="w-[104px] shrink-0 overflow-y-auto border-r border-[#F0F0F0] bg-[#FAFAFA]">
          {tree.map((cat) => {
            const isActive = (activeParent ?? tree[0]?.id) === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveParent(cat.id)}
                className={`flex w-full flex-col items-center gap-2 border-l-[3px] px-2 py-3 transition-colors ${
                  isActive ? "border-[#00AFEF] bg-white" : "border-transparent hover:bg-white"
                }`}
              >
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#F1F7ED]">
                  <CategorySketchIcon
                    slug={cat.slug}
                    name={cat.name}
                    color={isActive ? "#00AFEF" : "#80665B"}
                    size={36}
                  />
                </span>
                <span
                  className={`text-xs font-semibold text-center leading-tight ${isActive ? "text-[#00AFEF]" : "text-[#1D1D1D]"}`}
                >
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
                className="mb-4 flex items-center justify-between rounded-xl bg-[#EBF5FF] px-4 py-3"
              >
                <span className="text-sm font-bold text-[#00AFEF]">View All {selected.name}</span>
                <ChevronRight className="h-5 w-5 text-[#00AFEF]" />
              </Link>

              {selected.sub_categories && selected.sub_categories.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3">
                  {selected.sub_categories.map((sub) => (
                    <Link
                      key={sub.id}
                      to="/category/$slug"
                      params={{ slug: sub.slug }}
                      className="group flex flex-col items-center gap-2 rounded-xl border border-[#F0F0F0] bg-white p-3 transition-colors hover:border-[#00AFEF]"
                    >
                      <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F7F9F5] transition-transform group-hover:scale-105">
                        <CategorySketchIcon slug={sub.slug} name={sub.name} size={40} />
                      </span>
                      <span className="text-xs font-semibold text-[#1D1D1D] text-center leading-tight">
                        {sub.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-sm text-center text-[#727272]">No sub-categories</p>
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
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#F1F7ED]">
                    <CategorySketchIcon slug={cat.slug} name={cat.name} size={36} />
                  </span>
                  <h2 className="text-xl font-extrabold text-[#1D1D1D]">{cat.name}</h2>
                </div>
                <Link
                  to="/category/$slug"
                  params={{ slug: cat.slug }}
                  className="flex items-center gap-1 text-sm font-semibold text-[#00AFEF] hover:underline"
                >
                  View All <ChevronRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Sub-categories grid */}
              {cat.sub_categories && cat.sub_categories.length > 0 ? (
                <div className="grid grid-cols-4 gap-4 lg:grid-cols-6 xl:grid-cols-8">
                  {cat.sub_categories.map((sub) => (
                    <Link
                      key={sub.id}
                      to="/category/$slug"
                      params={{ slug: sub.slug }}
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#E6E8E7] bg-white p-4 transition-all hover:border-[#00AFEF] hover:shadow-sm"
                    >
                      <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#F7F9F5] transition-transform group-hover:scale-105">
                        <CategorySketchIcon slug={sub.slug} name={sub.name} size={44} />
                      </span>
                      <span className="text-sm font-semibold text-[#1D1D1D] text-center leading-snug">
                        {sub.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                /* No sub-categories — show the parent itself as a card */
                <div className="grid grid-cols-4 gap-4 lg:grid-cols-6 xl:grid-cols-8">
                  <Link
                    to="/category/$slug"
                    params={{ slug: cat.slug }}
                    className="group flex flex-col items-center gap-2 rounded-2xl border border-[#E6E8E7] bg-white p-4 transition-all hover:border-[#00AFEF] hover:shadow-sm"
                  >
                    <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#F7F9F5] transition-transform group-hover:scale-105">
                      <CategorySketchIcon slug={cat.slug} name={cat.name} size={44} />
                    </span>
                    <span className="text-sm font-semibold text-[#1D1D1D] text-center leading-snug">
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
