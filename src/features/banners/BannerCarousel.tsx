import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/api/banners";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);
  const len = banners.length;

  const next = useCallback(() => setCurrent((c) => (c + 1) % len), [len]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + len) % len), [len]);

  useEffect(() => {
    if (len <= 1) return;
    const t = setInterval(next, 4500);
    return () => clearInterval(t);
  }, [len, next]);

  if (!len) return null;

  return (
    <div className="relative w-full overflow-hidden bg-[#F5F5F5]">
      {/* Slides */}
      <div
        className="flex transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((b) => (
          <a
            key={b.id}
            href={b.href || "/"}
            className="relative block w-full shrink-0"
            style={{ minWidth: "100%" }}
          >
            {/* Mobile: 4:3 ratio, Desktop: 16:5 ratio */}
            <div className="relative w-full" style={{ paddingBottom: "clamp(56%, 75%, 75%)" }}>
              <img
                src={b.image}
                alt={b.title}
                className="absolute inset-0 h-full w-full object-cover"
                loading="eager"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" />
              {/* Text */}
              <div className="absolute inset-0 flex flex-col justify-end px-4 pb-6 md:justify-center md:px-12 md:pb-0">
                {b.subtitle && (
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/80 md:text-xs">{b.subtitle}</p>
                )}
                <h2 className="mt-0.5 text-lg font-extrabold leading-tight text-white drop-shadow md:mt-1 md:text-3xl">
                  {b.title}
                </h2>
                <span className="mt-2 inline-block w-fit rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#1D1D1D] shadow hover:bg-[#00AFEF] hover:text-white transition-colors md:mt-3 md:px-6 md:py-2 md:text-sm">
                  {b.cta}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Dots */}
      {len > 1 && (
        <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? "w-5 bg-white" : "w-1.5 bg-white/50"}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}

      {/* Arrows — desktop only */}
      {len > 1 && (
        <>
          <button
            onClick={(e) => { e.preventDefault(); prev(); }}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 hidden md:grid h-9 w-9 place-items-center rounded-full bg-white/80 shadow text-[#1D1D1D] hover:bg-white transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); next(); }}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 hidden md:grid h-9 w-9 place-items-center rounded-full bg-white/80 shadow text-[#1D1D1D] hover:bg-white transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
