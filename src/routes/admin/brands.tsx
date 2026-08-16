import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Brand } from "@/lib/api/index";

export const Route = createFileRoute("/admin/brands")({
  component: AdminBrandsPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY: Omit<Brand, "id"> = { name: "", logo: "" };

function AdminBrandsPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<Brand> & { id?: string } }>({
    open: false, item: EMPTY,
  });

  const { data: brands = [], isLoading } = useQuery<Brand[]>({
    queryKey: ["admin", "brands"],
    queryFn: () => client.get("/api/brands").then((r) => unwrap(r)),
  });

  const save = useMutation({
    mutationFn: (item: Partial<Brand> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/brands/${id}`, body).then((r) => r.data)
        : client.post("/api/brands", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "brands"] });
      setModal({ open: false, item: EMPTY });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/brands/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "brands"] }),
  });

  const f = modal.item;
  const set = (k: keyof typeof f, v: string) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Brands</h1>
        <button
          onClick={() => setModal({ open: true, item: { ...EMPTY } })}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Brand
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={b.logo}
                  alt={b.name}
                  className="h-10 w-10 rounded object-contain"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                />
                <span className="text-sm font-medium">{b.name}</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setModal({ open: true, item: { ...b } })}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => del.mutate(b.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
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
              <h2 className="text-lg font-bold">{f.id ? "Edit Brand" : "Add Brand"}</h2>
              <button onClick={() => setModal({ open: false, item: EMPTY })}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium capitalize text-muted-foreground">Name</label>
                <input
                  value={(f.name as string) ?? ""}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <ImageUpload
                label="Logo"
                value={(f.logo as string) ?? ""}
                onChange={(url) => set("logo", url)}
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setModal({ open: false, item: EMPTY })}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => save.mutate(f as Brand)}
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
