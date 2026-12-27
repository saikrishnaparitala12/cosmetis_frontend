import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  MapPin,
  Plus,
  ChevronRight,
  ChevronLeft,
  Truck,
  Smartphone,
  Banknote,
  CreditCard,
  Wallet,
  CheckCircle,
  Loader2,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { commerceRepository, isDemoMode } from "@/demo/commerceRepository";
import { getApiErrorMessage } from "@/lib/api";
import type { Address } from "@/lib/api/addresses";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Beauty Boutique" }] }),
  component: CheckoutPage,
});

type Step = "address" | "payment";

const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  line1: z.string().trim().min(5, "Enter your address."),
  line2: z.string().optional(),
  city: z.string().trim().min(2, "Enter your city."),
  state: z.string().trim().min(2, "Enter your state."),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode."),
  is_default: z.boolean(),
});

const EMPTY_ADDR: z.infer<typeof addressSchema> = {
  name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

type AddressTextField = Exclude<keyof typeof EMPTY_ADDR, "is_default">;

const ADDRESS_FIELDS: Array<{ key: AddressTextField; label: string; span: 1 | 2 }> = [
  { key: "name", label: "Full Name", span: 1 },
  { key: "phone", label: "Phone", span: 1 },
  { key: "line1", label: "Address Line 1", span: 2 },
  { key: "line2", label: "Address Line 2 (optional)", span: 2 },
  { key: "city", label: "City", span: 1 },
  { key: "state", label: "State", span: 1 },
  { key: "pincode", label: "Pincode", span: 1 },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();
  const { items, subtotal, mrpTotal, clear } = useCart();

  const [step, setStep] = useState<Step>("address");
  const [selectedAddr, setSelectedAddr] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<"cod" | "upi" | "card" | "wallet">("cod");
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrError, setAddrError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors: addressErrors },
  } = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { ...EMPTY_ADDR },
  });
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    setCouponCode(window.sessionStorage.getItem("checkout_coupon") ?? "");
    setCouponDiscount(Number(window.sessionStorage.getItem("checkout_discount") ?? 0));
  }, []);

  const shippingThreshold = siteContent?.free_shipping_threshold ?? 299;
  const shippingFee = siteContent?.standard_shipping_fee ?? 40;
  const freeShipping = subtotal >= shippingThreshold;
  const shippingAmount = freeShipping ? 0 : shippingFee;
  const total = subtotal + shippingAmount - couponDiscount;

  const { data: addresses = [], refetch: refetchAddresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => commerceRepository.getAddresses(token ?? undefined),
    enabled: !!token || isDemoMode,
  });

  const saveAddr = useMutation({
    mutationFn: (data: typeof EMPTY_ADDR) =>
      commerceRepository.saveAddress(data, token ?? undefined),
    onSuccess: (addr) => {
      refetchAddresses();
      setSelectedAddr(addr.id);
      setShowAddrForm(false);
      reset({ ...EMPTY_ADDR });
    },
    onError: (error: unknown) => setAddrError(getApiErrorMessage(error, "Failed to save address")),
  });

  const placeOrder = useMutation({
    mutationFn: () =>
      commerceRepository.createOrder(
        {
          items: items.map((i) => ({
            product_id: i.product.id,
            name: i.product.name,
            image: i.product.images?.[0],
            price: i.variant?.price ?? i.product.price ?? 0,
            sale_price: i.variant?.sale_price ?? i.product.sale_price,
            qty: i.qty,
            variant_id: i.variant?.id,
            variant_label: i.variant?.label,
          })),
          address_id: selectedAddr ?? undefined,
          coupon_code: couponCode || undefined,
          payment_method: payMethod,
        },
        token ?? undefined,
      ),
    onSuccess: (order) => {
      clear();
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("checkout_coupon");
        window.sessionStorage.removeItem("checkout_discount");
      }
      navigate({ to: "/order-success/$id", params: { id: order.id } });
    },
  });

  // Redirect after all hooks have run so checkout state remains stable across renders.
  if (!isAuthenticated) {
    navigate({ to: "/sign-in", search: { next: "/checkout" } });
    return null;
  }

  if (!items.length) {
    navigate({ to: "/cart" });
    return null;
  }

  const defaultAddr = addresses.find((a) => a.is_default) ?? addresses[0];
  if (!selectedAddr && defaultAddr) setSelectedAddr(defaultAddr.id);

  // ── STEP: ADDRESS ──────────────────────────────────────────
  if (step === "address") {
    return (
      <div className="min-h-full bg-[#F5F5F5] pb-20 md:pb-10">
        <div className="mx-auto max-w-2xl px-4 py-4 md:px-6">
          {/* Demo notice */}
          {isDemoMode && (
            <p className="mb-3 flex items-center gap-2 rounded-xl border border-dashed border-[#F5A623]/60 bg-[#FFF8E6] px-3 py-2 text-[11px] font-semibold text-[#9A6A00]">
              <Truck className="h-3.5 w-3.5 shrink-0" />
              Demo checkout — no real payment is collected and nothing is shipped.
            </p>
          )}
          {/* Header */}
          <div className="mb-4 flex items-center gap-2">
            <Link to="/cart" className="text-[#727272]">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-base font-extrabold text-[#1D1D1D]">Delivery Address</h1>
          </div>

          {/* Existing addresses */}
          <div className="flex flex-col gap-3">
            {addresses.map((a: Address) => (
              <button
                key={a.id}
                onClick={() => setSelectedAddr(a.id)}
                className={`w-full rounded-2xl border-2 bg-white p-4 text-left transition-colors ${selectedAddr === a.id ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${selectedAddr === a.id ? "border-[#00AFEF] bg-[#00AFEF]" : "border-[#C4C4C4]"}`}
                  >
                    {selectedAddr === a.id && <div className="h-2 w-2 rounded-full bg-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#1D1D1D]">{a.name}</p>
                      {a.is_default && (
                        <span className="rounded bg-[#EBF5E0] px-1.5 py-0.5 text-[10px] font-bold text-[#59A30E]">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#727272] mt-0.5">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}
                    </p>
                    <p className="text-xs text-[#727272]">
                      {a.city}, {a.state} — {a.pincode}
                    </p>
                    <p className="text-xs text-[#727272]">{a.phone}</p>
                  </div>
                </div>
              </button>
            ))}

            {/* Add new address */}
            {!showAddrForm ? (
              <button
                onClick={() => setShowAddrForm(true)}
                className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-[#00AFEF] bg-white p-4 text-sm font-bold text-[#00AFEF]"
              >
                <Plus className="h-4 w-4" /> Add New Address
              </button>
            ) : (
              <form
                onSubmit={handleSubmit((values) => {
                  setAddrError("");
                  saveAddr.mutate(values);
                })}
                className="rounded-2xl border border-[#E6E8E7] bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-bold text-[#1D1D1D]">New Address</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddrForm(false);
                      reset({ ...EMPTY_ADDR });
                    }}
                  >
                    <X className="h-4 w-4 text-[#727272]" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {ADDRESS_FIELDS.map(({ key, label, span }) => (
                    <div key={key} className={span === 2 ? "col-span-2" : ""}>
                      <label
                        htmlFor={key}
                        className="mb-1 block text-[11px] font-semibold text-[#727272]"
                      >
                        {label}
                      </label>
                      <input
                        id={key}
                        inputMode={key === "phone" || key === "pincode" ? "numeric" : undefined}
                        {...register(key)}
                        className="w-full rounded-xl border border-[#E6E8E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20"
                      />
                      {addressErrors[key]?.message && (
                        <p role="alert" className="mt-1 text-[10px] text-[#E53935]">
                          {addressErrors[key]?.message}
                        </p>
                      )}
                    </div>
                  ))}
                  <div className="col-span-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_default"
                      {...register("is_default")}
                      className="h-4 w-4 accent-[#00AFEF]"
                    />
                    <label htmlFor="is_default" className="text-xs font-medium text-[#1D1D1D]">
                      Set as default address
                    </label>
                  </div>
                </div>
                {addrError && <p className="mt-2 text-xs text-[#F04438]">{addrError}</p>}
                <button
                  type="submit"
                  disabled={saveAddr.isPending}
                  className="mt-3 w-full rounded-xl bg-[#00AFEF] py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saveAddr.isPending ? "Saving…" : "Save Address"}
                </button>
              </form>
            )}
          </div>

          {/* Order summary */}
          <div className="mt-4 rounded-2xl border border-[#E6E8E7] bg-white p-4">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D]">
              Order Summary
            </p>
            <div className="flex flex-col gap-1.5 text-xs text-[#727272]">
              <div className="flex justify-between">
                <span>{items.length} item(s)</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className={freeShipping ? "text-[#59A30E] font-semibold" : ""}>
                  {freeShipping ? "FREE" : `₹${shippingAmount}`}
                </span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#59A30E] font-semibold">
                  <span>Coupon</span>
                  <span>-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E6E8E7] pt-2 text-sm font-extrabold text-[#1D1D1D]">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="fixed inset-x-0 bottom-[56px] z-30 border-t border-[#E6E8E7] bg-white p-3 md:static md:bottom-auto md:border-0 md:bg-transparent md:p-0 md:mt-4 md:max-w-2xl md:mx-auto md:px-6">
          <button
            onClick={() => setStep("payment")}
            disabled={!selectedAddr}
            className="flex w-full items-center justify-center gap-1 rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white disabled:opacity-50"
          >
            Proceed to Payment <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // ── STEP: PAYMENT ──────────────────────────────────────────
  return (
    <div className="min-h-full bg-[#F5F5F5] pb-20 md:pb-10">
      <div className="mx-auto max-w-2xl px-4 py-4 md:px-6">
        <div className="mb-4 flex items-center gap-2">
          <button onClick={() => setStep("address")} className="text-[#727272]">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-extrabold text-[#1D1D1D]">Payment</h1>
        </div>

        {/* Delivery address recap */}
        {(() => {
          const addr = addresses.find((a: Address) => a.id === selectedAddr);
          return addr ? (
            <div className="mb-3 flex items-start gap-3 rounded-2xl border border-[#E6E8E7] bg-white p-3">
              <MapPin className="h-4 w-4 text-[#00AFEF] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#1D1D1D]">Delivering to: {addr.name}</p>
                <p className="text-[11px] text-[#727272] truncate">
                  {addr.line1}, {addr.city} — {addr.pincode}
                </p>
              </div>
              <button
                onClick={() => setStep("address")}
                className="text-[11px] font-bold text-[#00AFEF]"
              >
                Change
              </button>
            </div>
          ) : null;
        })()}

        {/* Payment options */}
        <div className="flex flex-col gap-3">
          {/* COD */}
          <button
            onClick={() => setPayMethod("cod")}
            className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors ${payMethod === "cod" ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
          >
            <div
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${payMethod === "cod" ? "border-[#00AFEF] bg-[#00AFEF]" : "border-[#C4C4C4]"}`}
            >
              {payMethod === "cod" && <div className="h-2 w-2 rounded-full bg-white" />}
            </div>
            <Banknote className="h-5 w-5 text-[#59A30E]" />
            <div>
              <p className="text-sm font-bold text-[#1D1D1D]">Cash on Delivery</p>
              <p className="text-[11px] text-[#727272]">Pay when your order arrives</p>
            </div>
          </button>

          {/* UPI */}
          <button
            onClick={() => setPayMethod("upi")}
            className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors ${payMethod === "upi" ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
          >
            <div
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${payMethod === "upi" ? "border-[#00AFEF] bg-[#00AFEF]" : "border-[#C4C4C4]"}`}
            >
              {payMethod === "upi" && <div className="h-2 w-2 rounded-full bg-white" />}
            </div>
            <Smartphone className="h-5 w-5 text-[#00AFEF]" />
            <div>
              <p className="text-sm font-bold text-[#1D1D1D]">UPI Payment</p>
              <p className="text-[11px] text-[#727272]">GPay, PhonePe, Paytm & more</p>
            </div>
          </button>

          {/* UPI app buttons */}
          {payMethod === "upi" && (
            <p className="rounded-xl border border-dashed border-[#D6D6D6] bg-white px-4 py-3 text-xs text-[#727272]">
              UPI is shown as a demo payment choice. No UPI app will open and no payment details are
              collected.
            </p>
          )}

          {/* Card */}
          <button
            onClick={() => setPayMethod("card")}
            className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors ${payMethod === "card" ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
          >
            <div
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${payMethod === "card" ? "border-[#00AFEF] bg-[#00AFEF]" : "border-[#C4C4C4]"}`}
            >
              {payMethod === "card" && <div className="h-2 w-2 rounded-full bg-white" />}
            </div>
            <CreditCard className="h-5 w-5 text-[#9B59B6]" />
            <div>
              <p className="text-sm font-bold text-[#1D1D1D]">Card</p>
              <p className="text-[11px] text-[#727272]">Credit / Debit card (demo)</p>
            </div>
          </button>

          {/* Wallet */}
          <button
            onClick={() => setPayMethod("wallet")}
            className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 text-left transition-colors ${payMethod === "wallet" ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
          >
            <div
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${payMethod === "wallet" ? "border-[#00AFEF] bg-[#00AFEF]" : "border-[#C4C4C4]"}`}
            >
              {payMethod === "wallet" && <div className="h-2 w-2 rounded-full bg-white" />}
            </div>
            <Wallet className="h-5 w-5 text-[#F5A623]" />
            <div>
              <p className="text-sm font-bold text-[#1D1D1D]">Wallet</p>
              <p className="text-[11px] text-[#727272]">Use a demo wallet balance</p>
            </div>
          </button>
        </div>

        {/* Order summary */}
        <div className="mt-4 rounded-2xl border border-[#E6E8E7] bg-white p-4">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D]">
            Order Summary
          </p>
          <div className="flex flex-col gap-1 text-xs text-[#727272]">
            {items.map((i) => (
              <div key={i.product.id} className="flex justify-between">
                <span className="truncate max-w-[200px]">
                  {i.product.name} × {i.qty}
                </span>
                <span>₹{(i.product.sale_price ?? i.product.price ?? 0) * i.qty}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-[#E6E8E7] pt-2">
              <span>Shipping</span>
              <span className={freeShipping ? "text-[#59A30E] font-semibold" : ""}>
                {freeShipping ? "FREE" : `₹${shippingAmount}`}
              </span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-[#59A30E] font-semibold">
                <span>Coupon</span>
                <span>-₹{couponDiscount}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E6E8E7] pt-2 text-sm font-extrabold text-[#1D1D1D]">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </div>
        </div>

        {placeOrder.isError && (
          <p className="mt-3 text-xs text-[#F04438]">
            {getApiErrorMessage(placeOrder.error, "Failed to place order. Try again.")}
          </p>
        )}
      </div>

      {/* Bottom bar — place demo order */}
      <div className="fixed inset-x-0 bottom-[56px] z-30 border-t border-[#E6E8E7] bg-white p-3 md:static md:bottom-auto md:border-0 md:bg-transparent md:p-0 md:mt-4 md:max-w-2xl md:mx-auto md:px-6">
        <button
          onClick={() => placeOrder.mutate()}
          disabled={placeOrder.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white disabled:opacity-60"
        >
          {placeOrder.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="h-4 w-4" />
          )}
          {placeOrder.isPending ? "Placing Order…" : `Place Demo Order · ₹${total}`}
        </button>
        <p className="mt-2 text-center text-[10px] text-[#9E9E9E]">
          <Truck className="inline h-3 w-3 mr-0.5" /> Demo only · no payment is collected
        </p>
      </div>
    </div>
  );
}
