import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronRight, Leaf, Sparkles, TrendingUp, Tag } from "lucide-react";
import { GoodnessSketchIcon, CategorySketchIcon } from "@/components/layout/CategorySketchIcon";
import { BannerCarousel } from "@/features/banners/BannerCarousel";
import { ProductCarousel } from "@/features/products/components/ProductCarousel";
import { commerceRepository } from "@/demo/commerceRepository";
import { HOME_CATEGORY_TABS, productsForHomeCategory } from "@/data/homepageData";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beauty Boutique | Beauty & Personal Care" },
      {
        name: "description",
        content:
          "Explore skincare, haircare, body care and beauty products in the Beauty Boutique catalogue.",
      },
    ],
  }),
  component: HomePage,
});

const GOODNESS = [
  { icon: "natural", label: "Thoughtful picks" },
  { icon: "cruelty-free", label: "Everyday care" },
  { icon: "toxin-free", label: "Clear details" },
  { icon: "sustainable", label: "Simple routines" },
  { icon: "made-safe", label: "Demo collection" },
  { icon: "made-in-india", label: "Original artwork" },
] as const;

function HomePage() {
  const [selectedTab, setSelectedTab] = useState(HOME_CATEGORY_TABS[0].id);
  const bannersQuery = useQuery({
    queryKey: ["home-banners"],
    queryFn: commerceRepository.getBanners,
    staleTime: Infinity,
  });
  const productsQuery = useQuery({
    queryKey: ["home-products"],
    queryFn: commerceRepository.getProducts,
    staleTime: Infinity,
  });
  const offersQuery = useQuery({
    queryKey: ["home-offers"],
    queryFn: commerceRepository.getOffers,
    staleTime: Infinity,
  });
  const products = productsQuery.data ?? [];
  const selected =
    HOME_CATEGORY_TABS.find((tab) => tab.id === selectedTab) ?? HOME_CATEGORY_TABS[0];
  const collection = productsForHomeCategory(products, selected.group);
  const secondaryBanner = bannersQuery.data?.[2];
  const bestsellers = products
    .filter((p) => p.is_bestseller || p.tag === "Bestseller")
    .slice(0, 10);
  const newLaunches = products.filter((p) => p.is_new || p.tag === "New").slice(0, 10);
  const salePicks = products
    .filter((p) => p.sale_price && p.price && p.sale_price < p.price)
    .sort((a, b) => (b.sale_price ?? 0) / (b.price ?? 1) - (a.sale_price ?? 0) / (a.price ?? 1))
    .slice(0, 10);
  const byCategory = (slug: string) => products.filter((p) => p.category === slug).slice(0, 10);
  const facePicks = byCategory("skin");
  const hairPicks = byCategory("hair");
  const babyPicks = byCategory("mom-baby");
  const makeupPicks = byCategory("makeup");
  const bodyPicks = byCategory("bath-body").concat(byCategory("fragrance")).slice(0, 10);
  const featuredBanner = bannersQuery.data?.[0];
  const ingredientCollections = ["Rice Water", "Vitamin C", "Rosemary"].map((ingredient) => ({
    ingredient,
    products: products
      .filter((product) =>
        product.ingredients?.some((item) => item.toLowerCase().includes(ingredient.toLowerCase())),
      )
      .slice(0, 4),
  }));

  return (
    <div className="bg-white text-[#1D1D1D]">
      <section aria-label="Beauty Boutique featured collection">
        {bannersQuery.isPending ? (
          <div className="aspect-[1.55/1] animate-pulse bg-[#F6F7F7] sm:aspect-[3.45/1]" />
        ) : bannersQuery.isError ? (
          <div className="flex aspect-[1.55/1] w-full items-center justify-center bg-[#F6F7F7] px-5 text-center text-sm text-[#4F4F4F] sm:aspect-[3.45/1]">
            Explore the Beauty Boutique collection
          </div>
        ) : (
          <BannerCarousel banners={(bannersQuery.data ?? []).slice(0, 5)} />
        )}
      </section>

      <section
        aria-labelledby="most-loved-title"
        className="mx-auto w-full max-w-[1190px] px-0 pb-5 pt-5 sm:px-4 sm:pb-8 sm:pt-7 lg:pt-9"
      >
        <div className="px-4 text-center sm:px-0">
          <h1
            id="most-loved-title"
            className="font-heading text-xl font-bold leading-tight text-[#1D1D1D] sm:text-2xl lg:text-[28px]"
          >
            Most-Loved by <strong className="font-extrabold">Customers</strong>
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Shop popular product collections"
          className="scrollbar-none mx-auto mt-4 flex snap-x snap-mandatory gap-0 overflow-x-auto px-0 pb-2 sm:mt-5 sm:justify-center sm:gap-5 lg:gap-4"
        >
          {HOME_CATEGORY_TABS.map((tab) => {
            const active = tab.id === selectedTab;
            const iconColor = tab.id === "sale" ? "#00AEEF" : active ? "#1D1D1D" : "#242424";
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="most-loved-products"
                onClick={() => setSelectedTab(tab.id)}
                className={`relative flex min-w-0 basis-1/3 shrink-0 snap-start flex-col items-center gap-1.5 px-1 pb-2 text-center after:absolute after:bottom-0 after:left-2 after:right-2 after:h-1 after:rounded-t-full after:transition-colors sm:min-w-[96px] sm:basis-auto ${active ? "after:bg-[#00AEEF]" : "after:bg-transparent"}`}
              >
                <CategorySketchIcon slug={tab.id} name={tab.label} color={iconColor} />
                <span
                  className={`max-w-[92px] text-[11px] font-semibold leading-tight sm:text-xs ${active ? "text-[#1D1D1D]" : "text-[#333333]"}`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="most-loved-products"
          role="tabpanel"
          aria-label={`${selected.label} collection`}
          className="mt-4 sm:mt-5"
        >
          <p className="mb-3 px-4 text-xs font-medium text-[#4F4F4F] sm:px-0 sm:text-sm">
            Discover our customers’ most-loved products
          </p>
          {productsQuery.isPending ? (
            <div className="scrollbar-none flex gap-3 overflow-hidden px-3 sm:px-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[.72] w-[calc(100vw_-_24px)] shrink-0 animate-pulse rounded-lg bg-[#F6F7F7] sm:w-[220px] md:w-[calc((100%_-_24px)_/_3)] lg:w-[calc((100%_-_48px)_/_5)]"
                />
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div
              role="status"
              className="mx-4 rounded-md bg-[#F6F7F7] px-4 py-8 text-center text-sm text-[#4F4F4F] sm:mx-0"
            >
              Products are temporarily unavailable.
            </div>
          ) : collection.length ? (
            <ProductCarousel products={collection} label={`${selected.label} products`} />
          ) : (
            <div className="mx-4 rounded-md bg-[#F6F7F7] px-4 py-8 text-center sm:mx-0">
              <p className="text-sm font-semibold text-[#333333]">
                No products are listed in this collection yet.
              </p>
              <a
                href={selected.route}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#008BC3] hover:underline"
              >
                Browse the collection <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
          <div className="mt-5 flex justify-center sm:mt-7">
            <Link
              to="/all-products"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-md border border-[#00AEEF] px-7 text-xs font-bold text-[#00AEEF] transition hover:bg-[#00AEEF] hover:text-white"
            >
              View all products <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      {/* Promotional collection panel */}
      {featuredBanner && salePicks.length > 0 && (
        <section
          aria-label="Special offer collection"
          className="mx-auto max-w-[1190px] px-3 pb-2 sm:px-4"
        >
          <div className="overflow-hidden rounded-2xl border border-[#E4E4E4] bg-[#F6F7F7]">
            <div className="relative aspect-[1.7/1] w-full sm:aspect-[3.2/1]">
              <img
                src={featuredBanner.image}
                alt={featuredBanner.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/55 via-[#111111]/20 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex max-w-[80%] flex-col justify-center px-5 sm:px-10 lg:px-14">
                <p className="text-[9px] font-bold uppercase tracking-[.18em] text-white sm:text-[11px]">
                  Beauty Boutique · Demo offer
                </p>
                <h2 className="mt-1 max-w-xl font-heading text-xl font-bold leading-tight text-white drop-shadow sm:text-3xl lg:text-4xl">
                  Big on care, easy on the pocket
                </h2>
                <Link
                  to="/offers"
                  className="mt-3 inline-flex h-9 w-fit items-center rounded-md bg-[#FFC300] px-4 text-xs font-bold text-[#1D1D1D] transition hover:bg-[#FFD84D]"
                >
                  Explore offers
                </Link>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <div className="mb-3 flex items-end justify-between px-1">
              <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
                Deals on customer favourites
              </h2>
              <Link
                to="/offers"
                className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
              >
                View all offers <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ProductCarousel products={salePicks} label="Special offer products" />
          </div>
        </section>
      )}

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section
          aria-label="Bestselling products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Bestsellers
            </h2>
            <Link
              to="/all-products"
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={bestsellers} label="Bestselling products" />
        </section>
      )}

      {/* New launches */}
      {newLaunches.length > 0 && (
        <section
          aria-label="New launches"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="flex items-center gap-1.5 font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              <Sparkles className="h-4 w-4 text-[#F5A623]" /> New Launches
            </h2>
            <Link
              to="/all-products"
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={newLaunches} label="New launch products" />
        </section>
      )}

      {/* Face care */}
      {facePicks.length > 0 && (
        <section
          aria-label="Face care products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Face Care
            </h2>
            <Link
              to="/category/$slug"
              params={{ slug: "skin" }}
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              Shop face care <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={facePicks} label="Face care products" />
        </section>
      )}

      {/* Hair care */}
      {hairPicks.length > 0 && (
        <section
          aria-label="Hair care products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Hair Care
            </h2>
            <Link
              to="/category/$slug"
              params={{ slug: "hair" }}
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              Shop hair care <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={hairPicks} label="Hair care products" />
        </section>
      )}

      {/* Baby care */}
      {babyPicks.length > 0 && (
        <section
          aria-label="Baby care products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Baby Care
            </h2>
            <Link
              to="/category/$slug"
              params={{ slug: "mom-baby" }}
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              Shop baby care <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={babyPicks} label="Baby care products" />
        </section>
      )}

      {/* Makeup */}
      {makeupPicks.length > 0 && (
        <section
          aria-label="Makeup products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">Makeup</h2>
            <Link
              to="/category/$slug"
              params={{ slug: "makeup" }}
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              Shop makeup <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={makeupPicks} label="Makeup products" />
        </section>
      )}

      {/* Body care */}
      {bodyPicks.length > 0 && (
        <section
          aria-label="Body care products"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center justify-between px-4 sm:px-0">
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Body & Fragrance
            </h2>
            <Link
              to="/category/$slug"
              params={{ slug: "bath-body" }}
              className="flex items-center gap-0.5 text-xs font-bold text-[#008BC3] hover:underline"
            >
              Shop body care <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProductCarousel products={bodyPicks} label="Body care products" />
        </section>
      )}

      {/* Featured ingredients */}
      <section
        aria-label="Featured ingredients"
        className="mx-auto max-w-[1190px] px-3 pb-2 pt-8 sm:px-4 sm:pt-10"
      >
        <div className="mb-3 flex items-end justify-between px-1">
          <div>
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Featured Ingredients
            </h2>
            <p className="mt-1 text-[10px] text-[#777]">
              Ingredient collections in the demo catalogue
            </p>
          </div>
          <Link to="/all-products" className="text-xs font-bold text-[#008BC3] hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {ingredientCollections.map(({ ingredient, products: picks }) => (
            <Link
              key={ingredient}
              to="/search"
              search={{ q: ingredient }}
              className="group flex items-center gap-3 border border-[#E5E5E5] bg-[#F6F7F7] p-3 transition hover:border-[#00AEEF]"
            >
              {picks[0]?.images?.[0] && (
                <img
                  src={picks[0].images[0]}
                  alt={`${ingredient} demo product`}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-wide text-[#008BC3]">
                  Ingredient edit
                </p>
                <h3 className="mt-1 text-sm font-bold text-[#1D1D1D]">{ingredient}</h3>
                <p className="mt-1 text-[10px] text-[#666]">{picks.length} sample products</p>
              </div>
              <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-[#008BC3] transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      {/* Combo offers */}
      {offersQuery.data && offersQuery.data.length > 0 && (
        <section
          aria-label="Combo offers"
          className="mx-auto max-w-[1190px] px-0 pb-2 pt-8 sm:px-4 sm:pt-10"
        >
          <div className="mb-3 flex items-center gap-2 px-4 sm:px-0">
            <Tag className="h-4 w-4 text-[#E53935]" />
            <h2 className="font-heading text-base font-bold text-[#1D1D1D] sm:text-lg">
              Combo Offers
            </h2>
          </div>
          <div className="grid gap-3 px-3 sm:grid-cols-3 sm:px-0">
            {offersQuery.data.slice(0, 3).map((offer) => (
              <Link
                key={offer.id}
                to="/offers"
                className="group rounded-xl border border-[#E4E4E4] bg-[#F6F7F7] p-4 transition hover:border-[#00AEEF] hover:shadow-sm"
              >
                <p className="text-xs font-bold text-[#E53935]">{offer.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#555555]">
                  {offer.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-0.5 text-[11px] font-bold text-[#008BC3] group-hover:underline">
                  View offer <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {secondaryBanner && (
        <section
          aria-label="More from Beauty Boutique"
          className="mx-auto max-w-[1190px] px-3 pb-7 sm:px-4 sm:pb-10"
        >
          <div className="relative overflow-hidden bg-[#F6F7F7]">
            <div className="relative aspect-[1.7/1] w-full sm:aspect-[3.45/1]">
              <img
                src={secondaryBanner.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/50 via-[#111111]/15 to-transparent" />
              <div className="absolute inset-y-0 left-0 flex max-w-[85%] flex-col justify-center px-5 sm:px-10 lg:px-14">
                <p className="text-[9px] font-bold uppercase tracking-[.18em] text-white sm:text-[11px]">
                  Beauty Boutique
                </p>
                <h2 className="mt-1 max-w-xl font-heading text-xl font-bold leading-tight text-white drop-shadow sm:text-3xl lg:text-4xl">
                  Make space for your everyday favourites
                </h2>
                <Link
                  to="/categories"
                  className="mt-3 inline-flex h-9 w-fit items-center rounded-md bg-[#00AEEF] px-4 text-xs font-bold text-white transition hover:bg-[#008BC3]"
                >
                  Explore all categories
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section
        aria-label="Beauty Boutique product values"
        className="border-y border-[#E2E2E2] bg-white"
      >
        <div className="mx-auto flex max-w-[1190px] items-center justify-start gap-5 overflow-x-auto px-3 py-4 scrollbar-none sm:justify-around sm:gap-2 sm:px-4">
          {GOODNESS.map((item) => (
            <div
              key={item.label}
              className="flex min-w-[82px] shrink-0 flex-col items-center gap-1 text-center"
            >
              <GoodnessSketchIcon kind={item.icon} />
              <span className="text-[9px] font-semibold text-[#1D1D1D] sm:text-[10px]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1190px] px-4 py-6 sm:py-8">
        <p className="max-w-4xl text-[10px] leading-relaxed text-[#555555] sm:text-xs">
          Explore beauty and personal care products at Beauty Boutique. Browse skincare, haircare,
          body care, makeup and more, or use the category tabs above to find products from the
          current catalogue.
        </p>
      </section>
    </div>
  );
}
