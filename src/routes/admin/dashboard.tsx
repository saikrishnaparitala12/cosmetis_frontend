import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getAdminClient } from "@/lib/api/admin";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboard,
});

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-foreground">{value}</p>
    </div>
  );
}

function AdminDashboard() {
  const client = getAdminClient();
  const dashboard = useQuery<{ total_products: number; total_categories: number; total_banners: number; total_brands: number; total_offers: number }>({
    queryKey: ["admin", "dashboard"],
    queryFn: () => client.get("/api/dashboard").then((r) => r.data?.data ?? r.data),
  });

  const d = dashboard.data;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-foreground">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Products" value={d?.total_products ?? 0} />
        <StatCard label="Categories" value={d?.total_categories ?? 0} />
        <StatCard label="Banners" value={d?.total_banners ?? 0} />
        <StatCard label="Brands" value={d?.total_brands ?? 0} />
        <StatCard label="Offers" value={d?.total_offers ?? 0} />
      </div>
    </div>
  );
}
