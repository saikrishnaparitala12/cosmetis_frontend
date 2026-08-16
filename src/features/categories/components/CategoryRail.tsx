import { Link } from "@tanstack/react-router";
import type { Category } from "@/lib/api/categories";

export function CategoryRail({ categories }: { categories: Category[] }) {
  return (
    <div className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
      {categories.map((c) => (
        <Link
          key={c.id}
          to="/category/$slug"
          params={{ slug: c.slug }}
          className="flex w-16 shrink-0 flex-col items-center gap-1.5"
        >
          <span
            className="grid h-16 w-16 place-items-center overflow-hidden rounded-full"
            style={{ backgroundColor: c.color }}
          >
            <img src={c.image} alt={c.name} className="h-full w-full object-cover" loading="lazy" />
          </span>
          <span className="text-center text-[10px] font-medium text-foreground">{c.name}</span>
        </Link>
      ))}
    </div>
  );
}