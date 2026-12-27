import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/api/banners";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const len = banners.length;
  const next = useCallback(() => setCurrent((index) => (index + 1) % len), [len]);
  const previous = useCallback(() => setCurrent((index) => (index - 1 + len) % len), [len]);

  useEffect(() => {
    if (len <= 1 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(next, 5000);
    return () => window.clearInterval(timer);
  }, [len, next, paused]);

  if (!len) return null;

  function endFocus(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
  }

  return (
    <div
      className="relative w-full overflow-hidden bg-[#F6F7F7]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={endFocus}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        const end = event.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (start == null || end == null || Math.abs(start - end) < 40) return;
        if (start - end > 0) next();
        else previous();
      }}
      aria-roledescription="carousel"
      aria-label="Beauty Boutique featured collections"
    >
      <div
        className="flex transition-transform duration-500 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {banners.map((banner, index) => {
          const content = (
            <>
              <picture>
                {banner.mobile_image && (
                  <source media="(max-width: 639px)" srcSet={banner.mobile_image} />
                )}
                <img
                  src={banner.image}
                  alt={banner.title}
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "auto"}
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-center"
                />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/45 via-[#111111]/10 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end px-5 pb-8 sm:justify-center sm:px-10 sm:pb-0 md:px-16">
                {banner.subtitle && (
                  <p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/90 drop-shadow md:text-xs">
                    {banner.subtitle}
                  </p>
                )}
                <h2 className="mt-1 max-w-xl text-lg font-extrabold leading-tight text-white drop-shadow-md sm:text-2xl md:text-4xl">
                  {banner.title}
                </h2>
                {banner.cta && (
                  <span className="mt-3 inline-flex w-fit rounded-full bg-white px-4 py-2 text-[10px] font-bold text-[#1D1D1D] shadow-sm transition hover:bg-[#00AFEF] hover:text-white md:px-5 md:text-xs">
                    {banner.cta}
                  </span>
                )}
              </div>
            </>
          );

          return banner.href ? (
            <a
              key={banner.id}
              href={banner.href}
              aria-label={`${banner.title}${banner.cta ? `, ${banner.cta}` : ""}`}
              aria-hidden={index !== current}
              tabIndex={index === current ? 0 : -1}
              className="relative block aspect-[1.55/1] w-full shrink-0 overflow-hidden bg-[#F6F7F7] sm:aspect-[3.75/1]"
            >
              {content}
            </a>
          ) : (
            <div
              key={banner.id}
              aria-hidden={index !== current}
              className="relative aspect-[1.55/1] w-full shrink-0 overflow-hidden bg-[#F6F7F7] sm:aspect-[3.75/1]"
            >
              {content}
            </div>
          );
        })}
      </div>
      {len > 1 && (
        <>
          <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:bottom-3">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show slide ${index + 1} of ${len}`}
                aria-current={index === current}
                className={`h-1.5 rounded-full transition-[width,background-color] motion-reduce:transition-none ${index === current ? "w-6 bg-white" : "w-1.5 bg-white/60 hover:bg-white"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={previous}
            aria-label="Previous featured collection"
            className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#1D1D1D] shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF] sm:grid"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next featured collection"
            className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/60 bg-white/90 text-[#1D1D1D] shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF] sm:grid"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}
