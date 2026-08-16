import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import type { Order } from "@/lib/api/orders";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrdersPage,
});

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

const statusColors: Record<Order["status"], string> = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function AdminOrdersPage() {
  const qc = useQueryClient();
  const client = getAdminClient();

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["admin", "orders"],
    queryFn: () => client.get("/api/orders").then((r) => r.data?.data ?? r.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order["status"] }) =>
      client.patch(`/api/orders/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orders"] }),
  });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : !orders.length ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card py-20 text-center">
          <Package className="h-10 w-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No orders yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Order ID</th>
                <th className="px-4 py-3 text-left">Items</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Payment</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-mono text-xs">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 max-w-[200px]">
                    {order.items.slice(0, 2).map((item) => (
                      <p key={item.product_id} className="truncate text-xs text-muted-foreground">
                        {item.name} × {item.qty}
                      </p>
                    ))}
                    {order.items.length > 2 && (
                      <p className="text-xs text-muted-foreground">+{order.items.length - 2} more</p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold">₹{order.total.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground text-xs">
                    {order.payment_method === "cod" ? "Cash on Delivery" : (order.payment_method ?? "—")}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${statusColors[order.status]}`}>
                        {order.status}
                      </span>
                      <select
                        value={order.status}
                        disabled={order.status === "cancelled" || updateStatus.isPending}
                        onChange={(e) =>
                          updateStatus.mutate({ id: order.id, status: e.target.value as Order["status"] })
                        }
                        className="rounded-lg border border-border bg-background px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="capitalize">
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
