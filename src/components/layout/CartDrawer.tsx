import { Link } from "@tanstack/react-router";
import { ChevronRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { DEMO_SITE_CONFIG } from "@/demo/siteConfig";
import { useQuery } from "@tanstack/react-query";
import { commerceRepository } from "@/demo/commerceRepository";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function CartDrawer() {
  const { items, count, subtotal, mrpTotal, setQty, remove, cartDrawerOpen, closeCartDrawer } =
    useCart();
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const shippingThreshold = siteContent?.free_shipping_threshold ?? DEMO_SITE_CONFIG.freeShippingThreshold;
  const freeShipping = subtotal >= shippingThreshold;
  const savings = mrpTotal - subtotal;

  return (
    <Dialog
      open={cartDrawerOpen}
      onOpenChange={(open) => {
        if (!open) closeCartDrawer();
      }}
    >
      <DialogContent className="fixed inset-y-0 left-auto right-0 top-0 h-dvh w-full max-w-[430px] translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-none border-0 bg-white p-0 shadow-2xl sm:rounded-l-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8ECE6] bg-white px-5 py-4 pr-14">
          <div>
            <DialogTitle className="text-base font-bold text-[#263326]">
              Your shopping bag <span className="font-medium text-[#737373]">({count})</span>
            </DialogTitle>
            <DialogDescription className="mt-1 text-[11px] text-[#737373]">
              Review the items you have added.
            </DialogDescription>
          </div>
        </div>
        {items.length ? (
          <>
            <ul className="flex-1 divide-y divide-[#EEF0EC] px-5">
              {items.map(({ product, qty, variant }) => (
                <li key={`${product.id}-${variant?.id ?? "default"}`} className="flex gap-3 py-4">
                  <Link
                    to="/product/$id"
                    params={{ id: product.id }}
                    onClick={closeCartDrawer}
                    className="h-[82px] w-[82px] shrink-0 overflow-hidden rounded-xl bg-[#F3F5F2]"
                  >
                    {product.images?.[0] && (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      onClick={closeCartDrawer}
                      className="line-clamp-2 pr-1 text-xs font-semibold leading-relaxed text-[#303830] hover:text-[#008FC2]"
                    >
                      {product.name}
                    </Link>
                    {(variant?.label ?? product.size) && (
                      <span className="mt-0.5 text-[10px] text-[#72796F]">
                        {variant?.label ?? product.size}
                      </span>
                    )}
                    <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                      <div className="flex h-8 items-center overflow-hidden rounded-lg border border-[#E3E9E0]">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() => setQty(product.id, qty - 1, variant?.id)}
                          className="grid h-8 w-8 place-items-center text-[#5F6A5D] hover:bg-[#F2F7EF]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span
                          aria-live="polite"
                          className="min-w-6 text-center text-xs font-semibold text-[#303830]"
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name} quantity`}
                          onClick={() => setQty(product.id, qty + 1, variant?.id)}
                          className="grid h-8 w-8 place-items-center text-[#5F6A5D] hover:bg-[#F2F7EF]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#303830]">
                          ₹
                          {(variant?.sale_price ??
                            product.sale_price ??
                            variant?.price ??
                            product.price ??
                            0) * qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name}`}
                          onClick={() => remove(product.id, variant?.id)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-[#8A5A55] hover:bg-[#FFF3F1]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="sticky bottom-0 border-t border-[#E8ECE6] bg-white px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-4">
              {!freeShipping && (
                <div className="mb-3">
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] text-[#555]">
                    <Truck className="h-3.5 w-3.5 text-[#00AEEF]" />
                    Add ₹{shippingThreshold - subtotal} more for free demo
                    delivery
                  </p>
                  <div className="h-1.5 overflow-hidden bg-[#EEEEEE]">
                    <div
                      className="h-full bg-[#00AEEF] transition-all"
                      style={{
                        width: `${Math.min(100, (subtotal / shippingThreshold) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
              {savings > 0 && (
                <div className="mb-2 flex items-center justify-between text-[11px] text-[#28733A]">
                  <span>Product savings</span>
                  <span>−₹{savings}</span>
                </div>
              )}
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-[#667064]">Subtotal</span>
                <strong className="text-[#263326]">₹{subtotal}</strong>
              </div>
              <Link
                to="/cart"
                onClick={closeCartDrawer}
                className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#008BC3]"
              >
                <Tag className="h-3.5 w-3.5" />
                Apply a demo coupon in your bag
                <ChevronRight className="ml-auto h-3.5 w-3.5" />
              </Link>
              <p className="mb-3 text-[10px] leading-relaxed text-[#737373]">
                Shipping and any applicable discounts are shown in your bag and at checkout.
              </p>
              <Link
                to="/cart"
                onClick={closeCartDrawer}
                className="mb-2 flex h-11 w-full items-center justify-center rounded-xl bg-[#00AFEF] text-xs font-bold text-white transition hover:bg-[#008FC2]"
              >
                View bag and checkout
              </Link>
              <button
                type="button"
                onClick={closeCartDrawer}
                className="flex h-10 w-full items-center justify-center text-xs font-semibold text-[#4F5B4D] hover:text-[#008FC2]"
              >
                Continue shopping
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F2F7EF]">
              <ShoppingBag className="h-7 w-7 text-[#6B8D58]" />
            </span>
            <p className="mt-4 text-sm font-bold text-[#303830]">Your bag is empty</p>
            <p className="mt-1 text-xs text-[#737373]">
              Add something from the collection to get started.
            </p>
            <button
              type="button"
              onClick={closeCartDrawer}
              className="mt-5 rounded-full bg-[#00AFEF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008FC2]"
            >
              Continue shopping
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
