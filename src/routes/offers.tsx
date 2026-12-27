import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Copy, Gift, Tag, TicketCheck, Truck } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { DEMO_SITE_CONFIG } from "@/demo/siteConfig";
import { ProductCarousel } from "@/features/products/components/ProductCarousel";
import { useCart } from "@/contexts/CartContext";

export const Route = createFileRoute("/offers")({
  head: () => ({ meta: [{ title: "Offers & Coupons — Beauty Boutique" }] }),
  component: OffersPage,
});

function OffersPage() {
  const { subtotal } = useCart();
  const { data: offers = [] } = useQuery({
    queryKey: ["offers"],
    queryFn: commerceRepository.getOffers,
  });
  const { data: products = [] } = useQuery({
    queryKey: ["products", "offers"],
    queryFn: commerceRepository.getProducts,
  });
  const { data: coupons = [] } = useQuery({
    queryKey: ["active-coupons"],
    queryFn: commerceRepository.getCoupons,
  });
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const shippingThreshold = siteContent?.free_shipping_threshold ?? DEMO_SITE_CONFIG.freeShippingThreshold;
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  async function applyCoupon(code: string) {
    setCouponCode(code);
    setCouponMessage("");
    try {
      const result = await commerceRepository.validateCoupon(code, subtotal);
      if (typeof window !== "undefined")
        window.sessionStorage.setItem("beauty_boutique_pending_coupon", code);
      setCouponMessage(
        `${code} is ready. Add eligible items to your bag to save ₹${result.discount}.`,
      );
    } catch (error) {
      if (typeof window !== "undefined")
        window.sessionStorage.setItem("beauty_boutique_pending_coupon", code);
      setCouponMessage(
        error instanceof Error ? `${code} saved. ${error.message}` : `${code} saved for checkout.`,
      );
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 1800);
    } catch {
      setCouponCode(code);
      setCouponMessage(`Coupon ${code} is ready to use in your bag.`);
    }
  }

  return (
    <div className="min-h-full bg-white pb-16 md:pb-8">
      <section className="bg-[#F6F7F7] px-4 py-8 md:py-12">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#008BC3]">
              Beauty Boutique demo offers
            </p>
            <h1 className="mt-2 font-heading text-2xl font-bold text-[#1D1D1D] md:text-4xl">
              Good care, better value
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#555]">
              Explore sample bundles and coupon codes. Every offer on this page is simulated for the
              storefront demo.
            </p>
          </div>
          <div className="flex items-center gap-3 border border-[#DADADA] bg-white px-4 py-3 text-xs text-[#333]">
            <Truck className="h-5 w-5 text-[#00AEEF]" />
            <span>
              Free demo delivery on orders over{" "}
              <strong>₹{shippingThreshold}</strong>
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-4 py-7 md:px-6">
        <div className="mb-7 grid gap-3 md:grid-cols-3">
          {offers.map((offer, index) => {
            const Icon = index === 0 ? Gift : index === 1 ? Tag : TicketCheck;
            return (
              <article
                key={offer.id}
                className="relative overflow-hidden border border-[#E5E5E5] bg-white p-5"
              >
                <span className="absolute right-0 top-0 bg-[#FFC300] px-3 py-1 text-[9px] font-bold uppercase tracking-wide text-[#1D1D1D]">
                  Demo offer
                </span>
                <Icon className="h-6 w-6 text-[#00AEEF]" />
                <h2 className="mt-4 text-base font-bold text-[#1D1D1D]">{offer.label}</h2>
                <p className="mt-2 min-h-10 text-xs leading-relaxed text-[#666]">
                  {offer.description}
                </p>
                <Link
                  to="/all-products"
                  className="mt-4 inline-flex text-xs font-bold text-[#008BC3] hover:underline"
                >
                  Shop eligible picks →
                </Link>
              </article>
            );
          })}
        </div>

        <section
          aria-labelledby="coupon-heading"
          className="border border-[#E5E5E5] bg-[#FBFBFB] p-4 md:p-6"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="coupon-heading" className="text-lg font-bold text-[#1D1D1D]">
                Demo coupon codes
              </h2>
              <p className="mt-1 text-xs text-[#666]">
                Select a code to carry it to your shopping bag.
              </p>
            </div>
            {couponMessage && (
              <p role="status" className="max-w-md text-xs font-semibold text-[#28733A]">
                {couponMessage}
              </p>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {coupons.map((coupon) => (
              <article
                key={coupon.id}
                className="flex flex-col border border-dashed border-[#C9D6D8] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-heading text-lg font-bold text-[#1D1D1D]">{coupon.code}</p>
                    <p className="mt-1 text-[11px] text-[#555]">{coupon.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(coupon.code)}
                    aria-label={`Copy coupon ${coupon.code}`}
                    className="grid h-8 w-8 shrink-0 place-items-center border border-[#E5E5E5] text-[#008BC3] hover:bg-[#F3FAFC]"
                  >
                    {copiedCode === coupon.code ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => applyCoupon(coupon.code)}
                  className="mt-4 border border-[#00AEEF] px-3 py-2 text-xs font-bold text-[#008BC3] hover:bg-[#00AEEF] hover:text-white"
                >
                  Use this code
                </button>
              </article>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (couponCode.trim()) void applyCoupon(couponCode.trim().toUpperCase());
            }}
            className="mt-5 flex max-w-xl gap-2"
          >
            <label className="sr-only" htmlFor="offer-coupon">
              Enter coupon code
            </label>
            <input
              id="offer-coupon"
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
              placeholder="Enter a demo coupon code"
              className="min-w-0 flex-1 border border-[#D8D8D8] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#00AEEF]"
            />
            <button className="bg-[#00AEEF] px-5 text-xs font-bold text-white hover:bg-[#008BC3]">
              Check code
            </button>
          </form>
        </section>

        <section className="mt-9" aria-labelledby="offer-products-heading">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 id="offer-products-heading" className="text-lg font-bold text-[#1D1D1D]">
                Favourites with a little extra
              </h2>
              <p className="mt-1 text-xs text-[#666]">Sample products for this storefront demo.</p>
            </div>
            <Link to="/all-products" className="text-xs font-bold text-[#008BC3] hover:underline">
              View all
            </Link>
          </div>
          <ProductCarousel
            products={products
              .filter((product) =>
                Boolean(
                  product.tag === "B1G1" ||
                  (product.sale_price && product.sale_price < (product.price ?? 0)),
                ),
              )
              .slice(0, 12)}
            label="Products included in demo offers"
          />
        </section>
      </div>
    </div>
  );
}
