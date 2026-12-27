import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag, Tag, Truck, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/contexts/CartContext";
import { commerceRepository } from "@/demo/commerceRepository";
import { DEMO_SITE_CONFIG } from "@/demo/siteConfig";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — Beauty Boutique" }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal, mrpTotal } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState<string>("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isValidating, setIsValidating] = useState(false);
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const shippingThreshold = siteContent?.free_shipping_threshold ?? DEMO_SITE_CONFIG.freeShippingThreshold;
  const shippingFee = siteContent?.standard_shipping_fee ?? DEMO_SITE_CONFIG.standardShippingFee;

  useEffect(() => {
    if (typeof window === "undefined" || subtotal <= 0) return;
    const pendingCode = window.sessionStorage.getItem("beauty_boutique_pending_coupon");
    if (!pendingCode) return;
    setCoupon(pendingCode);
    setIsValidating(true);
    void commerceRepository
      .validateCoupon(pendingCode, subtotal)
      .then((result) => {
        setCouponDiscount(result.discount);
        setCouponApplied(true);
        setCouponError("");
      })
      .catch((error: unknown) => {
        setCouponApplied(false);
        setCouponDiscount(0);
        setCouponError(
          error instanceof Error ? error.message : "This demo coupon could not be applied.",
        );
      })
      .finally(() => {
        setIsValidating(false);
        window.sessionStorage.removeItem("beauty_boutique_pending_coupon");
      });
  }, [subtotal]);

  async function applyCoupon() {
    const code = coupon.trim();
    if (!code) return;
    setIsValidating(true);
    setCouponError("");
    try {
      const result = await commerceRepository.validateCoupon(code, subtotal);
      setCouponDiscount(result.discount);
      setCouponApplied(true);
    } catch (err: unknown) {
      setCouponError(err instanceof Error ? err.message : "Invalid coupon code");
      setCouponApplied(false);
      setCouponDiscount(0);
    } finally {
      setIsValidating(false);
    }
  }

  function goToCheckout() {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("checkout_coupon", couponApplied ? coupon : "");
      window.sessionStorage.setItem("checkout_discount", String(couponDiscount));
    }
    navigate({ to: "/checkout" });
  }

  const savings = mrpTotal - subtotal;
  const freeShipping = subtotal >= shippingThreshold;
  const shippingAmount = freeShipping ? 0 : shippingFee;
  const total = subtotal + shippingAmount - couponDiscount;

  if (!items.length) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center bg-white">
        <ShoppingBag className="h-20 w-20 text-[#C4C4C4]" />
        <h1 className="text-xl font-extrabold text-[#1D1D1D]">Your bag is empty</h1>
        <p className="text-sm text-[#727272]">Looks like you haven't added anything yet.</p>
        <Link
          to="/"
          className="mt-2 rounded-full bg-[#00AFEF] px-8 py-3 text-sm font-bold uppercase text-white hover:bg-[#0099d4] transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const PriceSummary = () => (
    <div className="rounded-2xl border border-[#E6E8E7] bg-white p-4">
      <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D]">
        Price Details
      </h3>
      <div className="flex flex-col gap-2.5 text-xs text-[#727272]">
        <div className="flex justify-between">
          <span>Total MRP ({items.length} items)</span>
          <span>₹{mrpTotal}</span>
        </div>
        {savings > 0 && (
          <div className="flex justify-between text-[#59A30E] font-semibold">
            <span>Discount on MRP</span>
            <span>-₹{savings}</span>
          </div>
        )}
        {couponApplied && (
          <div className="flex justify-between text-[#59A30E] font-semibold">
            <span>Coupon Discount</span>
            <span>-₹{couponDiscount}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Shipping</span>
          <span className={freeShipping ? "text-[#59A30E] font-semibold" : ""}>
            {freeShipping ? "FREE" : `₹${shippingAmount}`}
          </span>
        </div>
        <div className="flex justify-between border-t border-[#E6E8E7] pt-2.5 font-extrabold text-sm text-[#1D1D1D]">
          <span>Total Amount</span>
          <span>₹{total}</span>
        </div>
      </div>
      {savings + couponDiscount > 0 && (
        <div className="mt-3 rounded-lg bg-[#EBF5E0] px-3 py-2 text-xs font-semibold text-[#59A30E]">
          You save ₹{savings + couponDiscount} in this demo order.
        </div>
      )}
      <button
        onClick={goToCheckout}
        className="mt-4 w-full rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold uppercase text-white hover:bg-[#0099d4] transition-colors"
      >
        Proceed to Checkout
      </button>
      <div className="mt-3 flex items-center justify-center gap-1 text-[10px] text-[#727272]">
        <Truck className="h-3 w-3" />
        <span>Demo checkout · no payment is collected</span>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F5F5F5] pb-28 md:pb-8 min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
        {/* Header */}
        <div className="mb-4 flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#00AFEF]" />
          <h1 className="text-base font-extrabold text-[#1D1D1D] md:text-xl">
            Shopping Bag <span className="text-[#727272] font-normal">({items.length})</span>
          </h1>
        </div>

        {/* Free shipping progress */}
        {!freeShipping && (
          <div className="mb-3 rounded-xl bg-white border border-[#E6E8E7] px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-[#727272] mb-1.5">
              <Truck className="h-3.5 w-3.5 text-[#00AFEF]" />
              <span>
                Add items worth{" "}
                <strong className="text-[#1D1D1D]">
                  ₹{shippingThreshold - subtotal}
                </strong>{" "}
                more for FREE delivery
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E6E8E7]">
              <div
                className="h-1.5 rounded-full bg-[#00AFEF] transition-all"
                style={{
                  width: `${Math.min((subtotal / shippingThreshold) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="md:grid md:grid-cols-[1fr_340px] md:gap-6">
          {/* Left — cart items */}
          <div className="flex flex-col gap-3">
            {items.map((i) => (
              <div
                key={`${i.product.id}-${i.variant?.id ?? "default"}`}
                className="flex gap-3 rounded-2xl border border-[#E6E8E7] bg-white p-3"
              >
                <Link to="/product/$id" params={{ id: i.product.id }}>
                  <img
                    src={i.product.images?.[0] ?? ""}
                    alt=""
                    className="h-24 w-24 rounded-xl object-cover bg-[#F5F5F5] shrink-0"
                  />
                </Link>
                <div className="flex flex-1 flex-col min-w-0">
                  <p className="text-[10px] font-bold uppercase text-[#727272]">
                    {i.product.brand}
                  </p>
                  <Link
                    to="/product/$id"
                    params={{ id: i.product.id }}
                    className="line-clamp-2 text-xs font-medium text-[#1D1D1D] md:text-sm"
                  >
                    {i.product.name}
                  </Link>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-sm font-extrabold text-[#1D1D1D]">
                      ₹
                      {i.variant?.sale_price ??
                        i.product.sale_price ??
                        i.variant?.price ??
                        i.product.price ??
                        0}
                    </span>
                    {(i.variant?.sale_price ?? i.product.sale_price) &&
                      (i.variant?.price ?? i.product.price) &&
                      (i.variant?.price ?? i.product.price ?? 0) >
                        (i.variant?.sale_price ?? i.product.sale_price ?? 0) && (
                        <span className="text-[11px] text-[#727272] line-through">
                          ₹{i.variant?.price ?? i.product.price}
                        </span>
                      )}
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-0 rounded-lg border border-[#E6E8E7] overflow-hidden">
                      <button
                        onClick={() => setQty(i.product.id, i.qty - 1, i.variant?.id)}
                        className="grid h-8 w-8 place-items-center text-[#727272] hover:bg-[#F5F5F5]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-[#1D1D1D]">
                        {i.qty}
                      </span>
                      <button
                        onClick={() => setQty(i.product.id, i.qty + 1, i.variant?.id)}
                        className="grid h-8 w-8 place-items-center text-[#727272] hover:bg-[#F5F5F5]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => remove(i.product.id, i.variant?.id)}
                      aria-label="Remove"
                      className="text-[#F04438] hover:opacity-70"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Coupon */}
            <div className="rounded-2xl border border-[#E6E8E7] bg-white p-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 shrink-0 text-[#00AFEF]" />
                <input
                  value={coupon}
                  onChange={(e) => {
                    setCoupon(e.target.value);
                    setCouponError("");
                    setCouponApplied(false);
                    setCouponDiscount(0);
                  }}
                  placeholder="Enter coupon code"
                  className="flex-1 text-xs outline-none placeholder:text-[#C4C4C4] text-[#1D1D1D]"
                />
                <button
                  onClick={applyCoupon}
                  disabled={isValidating}
                  className="text-xs font-bold text-[#00AFEF] hover:underline disabled:opacity-50"
                >
                  {isValidating ? "..." : "Apply"}
                </button>
              </div>
              {couponApplied && (
                <p className="mt-1.5 text-[11px] font-semibold text-[#59A30E]">
                  ✓ Coupon applied! You save ₹{couponDiscount}
                </p>
              )}
              {couponError && <p className="mt-1.5 text-[11px] text-[#F04438]">{couponError}</p>}
            </div>

            {/* Price summary — mobile only */}
            <div className="md:hidden">
              <PriceSummary />
            </div>
          </div>

          {/* Right — price summary desktop */}
          <div className="hidden md:block">
            <div className="sticky top-24">
              <PriceSummary />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom checkout bar */}
      <div className="fixed inset-x-0 bottom-[56px] z-30 flex items-center gap-3 border-t border-[#E6E8E7] bg-white p-3 md:hidden">
        <div>
          <p className="text-[10px] text-[#727272] line-through">₹{mrpTotal}</p>
          <p className="text-base font-extrabold text-[#1D1D1D]">₹{total}</p>
        </div>
        <button
          onClick={goToCheckout}
          className="flex-1 rounded-xl bg-[#00AFEF] py-3 text-xs font-extrabold uppercase text-white flex items-center justify-center gap-1"
        >
          Proceed to Checkout <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
