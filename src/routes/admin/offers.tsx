import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Offer } from "@/lib/api/offers";

export const Route = createFileRoute("/admin/offers")({
  component: AdminOffersPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY: Omit<Offer, "id"> = { label: "", description: "", discount: 0, image: "", is_active: true };

function AdminOffersPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<Offer> & { id?: string } }>({
    open: false, item: { ...EMPTY },
  });

  const { data: offers = [], isLoading } = useQuery<Offer[]>({
    queryKey: ["admin", "offers"],
    queryFn: () => client.get("/api/offers").then((r) => unwrap(r)),
  });

  const save = useMutation({
    mutationFn: (item: Partial<Offer> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/offers/${id}`, body).then((r) => r.data)
        : client.post("/api/offers", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "offers"] });
      setModal({ open: false, item: { ...EMPTY } });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/offers/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "offers"] }),
  });

  const f = modal.item;
  const set = (k: keyof typeof f, v: unknown) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Offers</h1>
        <button
          onClick={() => setModal({ open: true, item: { ...EMPTY } })}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Offer
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="flex flex-col gap-3">
          {offers.map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-xl border border-border bg-card px-5 py-4">
              <div className="flex items-center gap-3">
                {o.image && (
                  <img src={o.image} alt="" className="h-10 w-10 rounded object-cover" />
                )}
                <div>
                  <p className="text-sm font-bold text-foreground">{o.label}</p>
                  {o.description && <p className="text-xs text-muted-foreground">{o.description}</p>}
                  <div className="mt-0.5 flex items-center gap-2">
                    {o.discount != null && (
                      <span className="rounded bg-[#EBF5E0] px-1.5 py-0.5 text-[10px] font-bold text-[#59A30E]">
                        {o.discount}% OFF
                      </span>
                    )}
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${o.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {o.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setModal({ open: true, item: { ...o } })} className="text-muted-foreground hover:text-foreground">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => del.mutate(o.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{f.id ? "Edit Offer" : "Add Offer"}</h2>
              <button onClick={() => setModal({ open: false, item: { ...EMPTY } })}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Label *</label>
                <input
                  value={(f.label as string) ?? ""}
                  onChange={(e) => set("label", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
                <input
                  value={(f.description as string) ?? ""}
                  onChange={(e) => set("description", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Discount (%)</label>
                <input
                  type="number"
                  value={(f.discount as number) ?? 0}
                  onChange={(e) => set("discount", Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <ImageUpload
                label="Image"
                value={(f.image as string) ?? ""}
                onChange={(url) => set("image", url)}
              />
              <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={(f.is_active as boolean) ?? true}
                  onChange={(e) => set("is_active", e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                Active
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setModal({ open: false, item: { ...EMPTY } })} className="rounded-lg border border-border px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                onClick={() => save.mutate(f as Offer)}
                disabled={save.isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
              >
                {save.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
