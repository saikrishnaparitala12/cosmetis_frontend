import { Link } from "@tanstack/react-router";
import type { Category } from "@/lib/api/categories";
import { CategorySketchIcon } from "@/components/layout/CategorySketchIcon";

export function CategoryRail({ categories }: { categories: Category[] }) {
  return (
    <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
      {categories.map((c) => (
        <Link
          key={c.id}
          to="/category/$slug"
          params={{ slug: c.slug }}
          className="group flex w-16 shrink-0 flex-col items-center gap-1.5"
        >
          <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F1F7ED] transition-transform group-hover:-rotate-3 group-hover:scale-105">
            <CategorySketchIcon slug={c.slug} name={c.name} />
          </span>
          <span className="text-center text-[10px] font-medium text-foreground">{c.name}</span>
        </Link>
      ))}
    </div>
  );
}
