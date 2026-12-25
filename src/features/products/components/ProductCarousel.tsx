import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/api/products";
import { ProductCard } from "./ProductCard";

export function ProductCarousel({ products, label }: { products: Product[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.8, 250),
      behavior: "smooth",
    });
  }

  if (!products.length) return null;

  return (
    <div className="group/rail relative px-3 sm:px-0">
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-0 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF] focus-visible:ring-offset-2"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[calc(100vw_-_24px)] shrink-0 snap-start sm:w-[220px] md:w-[calc((100%_-_24px)_/_3)] lg:w-[calc((100%_-_48px)_/_5)]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
      {products.length > 3 && (
        <>
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label={`Scroll ${label} left`}
            className="absolute -left-3 top-[38%] z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#E4E4E4] bg-white text-[#1D1D1D] shadow-md transition hover:text-[#008BC3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF] md:grid"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label={`Scroll ${label} right`}
            className="absolute -right-3 top-[38%] z-10 hidden h-9 w-9 place-items-center rounded-full border border-[#E4E4E4] bg-white text-[#1D1D1D] shadow-md transition hover:text-[#008BC3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF] md:grid"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
