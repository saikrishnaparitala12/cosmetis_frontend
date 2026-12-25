import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  MapPin,
  Plus,
  ChevronRight,
  ChevronLeft,
  Truck,
  Smartphone,
  Banknote,
  CheckCircle,
  Loader2,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { addressesApi, getApiErrorMessage, ordersApi } from "@/lib/api";
import type { Address } from "@/lib/api/addresses";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Beauty Boutique" }] }),
  component: CheckoutPage,
});

type Step = "address" | "payment";

const EMPTY_ADDR = {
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

const UPI_APPS = [
  { id: "gpay", label: "Google Pay", color: "#4285F4", scheme: "gpay://upi/pay" },
  { id: "phonepe", label: "PhonePe", color: "#5F259F", scheme: "phonepe://pay" },
  { id: "paytm", label: "Paytm", color: "#00BAF2", scheme: "paytmmp://pay" },
  { id: "upi", label: "Other UPI", color: "#FF6D00", scheme: "upi://pay" },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const { user, token, isAuthenticated } = useAuth();
  const { items, subtotal, mrpTotal, clear } = useCart();

  const [step, setStep] = useState<Step>("address");
  const [selectedAddr, setSelectedAddr] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<"cod" | "upi">("cod");
  const upiId = import.meta.env.VITE_UPI_ID?.trim();
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({ ...EMPTY_ADDR });
  const [addrError, setAddrError] = useState("");
  const [couponCode] = useState<string>(() => {
    // read from sessionStorage if set from cart
    return sessionStorage.getItem("checkout_coupon") ?? "";
  });
  const [couponDiscount] = useState<number>(() => {
    return Number(sessionStorage.getItem("checkout_discount") ?? 0);
  });

  const freeShipping = subtotal >= 299;
  const shippingAmount = freeShipping ? 0 : 40;
  const total = subtotal + shippingAmount - couponDiscount;

  const { data: addresses = [], refetch: refetchAddresses } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => addressesApi.getAll(token!),
    enabled: !!token,
  });

  const saveAddr = useMutation({
    mutationFn: (data: typeof EMPTY_ADDR) => addressesApi.create(data, token!),
    onSuccess: (addr) => {
      refetchAddresses();
      setSelectedAddr(addr.id);
      setShowAddrForm(false);
      setAddrForm({ ...EMPTY_ADDR });
    },
    onError: (error: unknown) => setAddrError(getApiErrorMessage(error, "Failed to save address")),
  });

  const placeOrder = useMutation({
    mutationFn: () =>
      ordersApi.create(
        {
          items: items.map((i) => ({
            product_id: i.product.id,
            name: i.product.name,
            image: i.product.images?.[0],
            price: i.product.price ?? 0,
            sale_price: i.product.sale_price,
            qty: i.qty,
          })),
          address_id: selectedAddr ?? undefined,
          coupon_code: couponCode || undefined,
          payment_method: payMethod,
        },
        token!,
      ),
    onSuccess: (order) => {
      clear();
      sessionStorage.removeItem("checkout_coupon");
      sessionStorage.removeItem("checkout_discount");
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

  function handleUpiPay(scheme: string) {
    if (!upiId) return;
    const url = `${scheme}?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Beauty Boutique")}&am=${total}&cu=INR&tn=Order`;
    window.location.href = url;
    // After UPI app returns, place order as paid
    setTimeout(() => placeOrder.mutate(), 3000);
  }

  function setAddr(k: keyof typeof EMPTY_ADDR, v: string | boolean) {
    setAddrForm((f) => ({ ...f, [k]: v }));
  }

  const defaultAddr = addresses.find((a) => a.is_default) ?? addresses[0];
  if (!selectedAddr && defaultAddr) setSelectedAddr(defaultAddr.id);

  // ── STEP: ADDRESS ──────────────────────────────────────────
  if (step === "address") {
    return (
      <div className="min-h-full bg-[#F5F5F5] pb-20 md:pb-10">
        <div className="mx-auto max-w-2xl px-4 py-4 md:px-6">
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
              <div className="rounded-2xl border border-[#E6E8E7] bg-white p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-bold text-[#1D1D1D]">New Address</p>
                  <button onClick={() => setShowAddrForm(false)}>
                    <X className="h-4 w-4 text-[#727272]" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {ADDRESS_FIELDS.map(({ key, label, span }) => (
                    <div key={key} className={span === 2 ? "col-span-2" : ""}>
                      <label className="mb-1 block text-[11px] font-semibold text-[#727272]">
                        {label}
                      </label>
                      <input
                        value={addrForm[key]}
                        onChange={(e) => setAddr(key, e.target.value)}
                        className="w-full rounded-xl border border-[#E6E8E7] bg-white px-3 py-2 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20"
                      />
                    </div>
                  ))}
                  <div className="col-span-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_default"
                      checked={addrForm.is_default}
                      onChange={(e) => setAddr("is_default", e.target.checked)}
                      className="h-4 w-4 accent-[#00AFEF]"
                    />
                    <label htmlFor="is_default" className="text-xs font-medium text-[#1D1D1D]">
                      Set as default address
                    </label>
                  </div>
                </div>
                {addrError && <p className="mt-2 text-xs text-[#F04438]">{addrError}</p>}
                <button
                  onClick={() => {
                    setAddrError("");
                    saveAddr.mutate(addrForm);
                  }}
                  disabled={saveAddr.isPending}
                  className="mt-3 w-full rounded-xl bg-[#00AFEF] py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saveAddr.isPending ? "Saving…" : "Save Address"}
                </button>
              </div>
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
          {upiId && (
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
          )}

          {/* UPI app buttons */}
          {payMethod === "upi" && (
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E6E8E7] bg-white p-3">
              {UPI_APPS.map((app) => (
                <button
                  key={app.id}
                  onClick={() => handleUpiPay(app.scheme)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E8E7] py-3 text-xs font-bold text-[#1D1D1D] hover:border-[#00AFEF] transition-colors"
                  style={{ borderColor: app.color + "40" }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: app.color }} />
                  {app.label}
                </button>
              ))}
              <p className="col-span-2 text-center text-[10px] text-[#9E9E9E]">
                You'll be redirected to your UPI app to complete payment
              </p>
            </div>
          )}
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

      {/* Bottom bar — COD place order */}
      {payMethod === "cod" && (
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
            {placeOrder.isPending ? "Placing Order…" : `Place Order · ₹${total}`}
          </button>
          <p className="mt-2 text-center text-[10px] text-[#9E9E9E]">
            <Truck className="inline h-3 w-3 mr-0.5" /> Safe & Secure · Pay on delivery
          </p>
        </div>
      )}
    </div>
  );
}
