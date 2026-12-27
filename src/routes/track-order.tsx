import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock3, PackageCheck, Search, Truck } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { TRACKING_STEPS } from "@/demo/content";
import { useAuth } from "@/contexts/AuthContext";

export const Route = createFileRoute("/track-order")({
  head: () => ({ meta: [{ title: "Track Demo Order — Beauty Boutique" }] }),
  component: TrackOrderPage,
});

function TrackOrderPage() {
  const { token } = useAuth();
  const [orderId, setOrderId] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const { data: order, isFetching } = useQuery({
    queryKey: ["tracked-order", submittedId],
    queryFn: () => commerceRepository.getOrder(submittedId, token ?? undefined),
    enabled: Boolean(submittedId),
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedId(orderId.trim());
  }
  const statusIndex = order
    ? Math.max(
        0,
        TRACKING_STEPS.findIndex((step) => step.toLowerCase() === order.status.toLowerCase()),
      )
    : -1;

  return (
    <main className="min-h-[60vh] bg-white pb-16 md:pb-10">
      <div className="border-b border-[#E5E5E5] bg-[#F6F7F7]">
        <div className="mx-auto max-w-[1000px] px-4 py-8 md:px-6 md:py-12">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#008BC3]">
            Demo order lookup
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[#1D1D1D] md:text-4xl">
            Track your order
          </h1>
          <p className="mt-2 text-sm text-[#555]">
            Enter an order number created in this browser’s demo checkout.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[1000px] px-4 py-6 md:px-6">
        <form onSubmit={submit} className="flex max-w-xl gap-2">
          <label className="sr-only" htmlFor="tracking-id">
            Demo order number
          </label>
          <input
            id="tracking-id"
            required
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            placeholder="Example: BB-..."
            className="min-w-0 flex-1 border border-[#D8D8D8] px-3 py-3 text-sm outline-none focus:border-[#00AEEF]"
          />
          <button className="inline-flex items-center gap-2 bg-[#00AEEF] px-4 text-xs font-bold text-white hover:bg-[#008BC3]">
            <Search className="h-4 w-4" />
            Track
          </button>
        </form>
        {!submittedId && (
          <div className="mt-8 max-w-xl border border-dashed border-[#D8D8D8] bg-[#FAFAFA] p-5">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-[#00AEEF]" />
              <p className="text-xs leading-relaxed text-[#666]">
                Demo orders are stored locally in your browser. If you have not placed an order here
                yet, complete the demo checkout first. No shipment is created.
              </p>
            </div>
            <Link to="/all-products" className="mt-4 inline-block text-xs font-bold text-[#008BC3]">
              Continue shopping →
            </Link>
          </div>
        )}
        {submittedId && isFetching && (
          <p role="status" className="mt-6 text-sm text-[#666]">
            Looking up this demo order…
          </p>
        )}
        {submittedId && !isFetching && !order && (
          <div role="status" className="mt-6 border border-[#E5E5E5] p-5">
            <p className="text-sm font-bold text-[#1D1D1D]">We couldn’t find that order.</p>
            <p className="mt-1 text-xs text-[#666]">
              Check the order number and use the same browser where you placed it.
            </p>
          </div>
        )}
        {order && (
          <section className="mt-7 max-w-2xl border border-[#E5E5E5] bg-white p-4 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#008BC3]">
                  Demo order
                </p>
                <h2 className="mt-1 text-base font-bold text-[#1D1D1D]">{order.id}</h2>
                <p className="mt-1 text-xs text-[#666]">
                  Placed{" "}
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "recently"}
                </p>
              </div>
              <p className="text-sm font-bold text-[#1D1D1D]">
                ₹{order.total.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="mt-5 space-y-0">
              {TRACKING_STEPS.map((step, index) => {
                const done = index <= statusIndex;
                const Icon = index >= 3 ? Truck : index === 2 ? PackageCheck : CheckCircle2;
                return (
                  <div key={step} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full ${done ? "bg-[#00AEEF] text-white" : "bg-[#F1F1F1] text-[#AAA]"}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      {index < TRACKING_STEPS.length - 1 && (
                        <span className={`h-6 w-0.5 ${done ? "bg-[#00AEEF]" : "bg-[#E5E5E5]"}`} />
                      )}
                    </div>
                    <p
                      className={`pt-1.5 text-xs font-semibold ${done ? "text-[#1D1D1D]" : "text-[#999]"}`}
                    >
                      {step}
                      {done && (
                        <span className="ml-2 text-[10px] font-normal text-[#008BC3]">
                          Complete
                        </span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 border-t border-[#E5E5E5] pt-3 text-[10px] text-[#888]">
              Tracking status is a simulation. No carrier or delivery service is connected.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
