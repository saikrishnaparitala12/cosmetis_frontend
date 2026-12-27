import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle,
  Package,
  MapPin,
  Truck,
  ShoppingBag,
  ChevronRight,
  Clock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { commerceRepository, isDemoMode } from "@/demo/commerceRepository";

export const Route = createFileRoute("/order-success/$id")({
  head: () => ({ meta: [{ title: "Order Placed — Beauty Boutique" }] }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const { id } = Route.useParams();
  const { token } = useAuth();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(t);
  }, []);

  const { data: order } = useQuery({
    queryKey: ["order", id],
    queryFn: () => commerceRepository.getOrder(id, token ?? undefined),
    enabled: isDemoMode || !!token,
  });

  const { data: addresses = [] } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => commerceRepository.getAddresses(token ?? undefined),
    enabled: isDemoMode || !!token,
  });

  const deliveryAddr = addresses.find((a) => a.id === order?.address_id);

  const estimatedDate = new Date();
  estimatedDate.setDate(estimatedDate.getDate() + 5);
  const dateStr = estimatedDate.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const timeline = [
    { label: "Order Placed", done: true, icon: CheckCircle },
    { label: "Confirmed", done: true, icon: Package },
    { label: "Packed", done: false, icon: Package },
    { label: "Shipped", done: false, icon: Truck },
    { label: "Out for Delivery", done: false, icon: Truck },
    { label: "Delivered", done: false, icon: CheckCircle },
  ];

  return (
    <div className="min-h-[80vh] bg-[#F5F5F5] pb-24 md:pb-10">
      <div className="mx-auto max-w-lg px-4 py-8 md:px-6 flex flex-col gap-5">
        {/* Success hero */}
        <div
          className={`flex flex-col items-center gap-4 rounded-2xl bg-white border border-[#E6E8E7] p-8 text-center transition-all duration-500 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <div className="relative">
            <div className="grid h-24 w-24 place-items-center rounded-full bg-[#EBF5E0]">
              <CheckCircle className="h-12 w-12 text-[#59A30E]" strokeWidth={2.5} />
            </div>
          </div>

          <div>
            <h1 className="text-xl font-extrabold text-[#1D1D1D]">Order Placed Successfully!</h1>
            <p className="mt-1 text-sm text-[#727272]">
              Yay! Your order has been placed. We'll send you updates as it ships.
            </p>
          </div>

          {order && (
            <div className="w-full rounded-xl bg-[#F5F5F5] px-4 py-3 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#727272]">Order ID</span>
                <span className="text-xs font-bold text-[#1D1D1D]">
                  #{id.slice(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#727272]">Demo order total</span>
                <span className="text-sm font-extrabold text-[#1D1D1D]">
                  ₹{order.total.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-[#727272]">Payment</span>
                <span className="text-xs font-semibold text-[#1D1D1D] capitalize">
                  {{
                    cod: "Cash on Delivery",
                    upi: "UPI (demo)",
                    card: "Card (demo)",
                    wallet: "Wallet (demo)",
                  }[order.payment_method ?? "cod"] ?? "Demo payment"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Estimated delivery */}
        <div className="flex items-center gap-3 rounded-2xl bg-white border border-[#E6E8E7] p-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EBF5E0]">
            <Clock className="h-5 w-5 text-[#59A30E]" />
          </div>
          <div>
            <p className="text-xs text-[#727272]">Estimated demo delivery</p>
            <p className="text-sm font-extrabold text-[#1D1D1D]">{dateStr}</p>
          </div>
        </div>

        {/* Delivery address */}
        {deliveryAddr && (
          <div className="flex items-start gap-3 rounded-2xl bg-white border border-[#E6E8E7] p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FFF0F0]">
              <MapPin className="h-5 w-5 text-[#F04438]" />
            </div>
            <div>
              <p className="text-xs text-[#727272] mb-0.5">Delivering to</p>
              <p className="text-sm font-bold text-[#1D1D1D]">{deliveryAddr.name}</p>
              <p className="text-xs text-[#727272]">
                {deliveryAddr.line1}
                {deliveryAddr.line2 ? `, ${deliveryAddr.line2}` : ""}
              </p>
              <p className="text-xs text-[#727272]">
                {deliveryAddr.city}, {deliveryAddr.state} — {deliveryAddr.pincode}
              </p>
            </div>
          </div>
        )}

        {/* Order items */}
        {order && order.items?.length > 0 && (
          <div className="rounded-2xl bg-white border border-[#E6E8E7] p-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D] mb-3">
              Items Ordered
            </p>
            <div className="flex flex-col divide-y divide-[#F5F5F5]">
              {order.items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg object-cover bg-[#F5F5F5] shrink-0"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-[#F5F5F5] shrink-0 grid place-items-center">
                      <Package className="h-5 w-5 text-[#C4C4C4]" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1D1D1D] truncate">{item.name}</p>
                    <p className="text-xs text-[#727272]">Qty: {item.qty}</p>
                  </div>
                  <p className="text-sm font-bold text-[#1D1D1D] shrink-0">
                    ₹{((item.sale_price ?? item.price) * item.qty).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Order timeline */}
        <div className="rounded-2xl bg-white border border-[#E6E8E7] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#1D1D1D] mb-4">
            Order Status
          </p>
          <div className="flex flex-col gap-0">
            {timeline.map((step, i) => {
              const Icon = step.icon;
              const isLast = i === timeline.length - 1;
              return (
                <div key={step.label} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`grid h-8 w-8 place-items-center rounded-full ${step.done ? "bg-[#59A30E]" : "bg-[#F5F5F5]"}`}
                    >
                      <Icon className={`h-4 w-4 ${step.done ? "text-white" : "text-[#C4C4C4]"}`} />
                    </div>
                    {!isLast && (
                      <div className={`w-0.5 h-6 ${step.done ? "bg-[#59A30E]" : "bg-[#E6E8E7]"}`} />
                    )}
                  </div>
                  <p
                    className={`pt-1.5 text-sm font-semibold ${step.done ? "text-[#1D1D1D]" : "text-[#C4C4C4]"}`}
                  >
                    {step.label}
                    {step.done && (
                      <span className="ml-2 text-[10px] font-normal text-[#59A30E]">✓ Done</span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col gap-2">
          <Link
            to="/track-order"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white"
          >
            <Package className="h-4 w-4" /> Track My Order <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E6E8E7] bg-white py-3.5 text-sm font-bold text-[#1D1D1D]"
          >
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
