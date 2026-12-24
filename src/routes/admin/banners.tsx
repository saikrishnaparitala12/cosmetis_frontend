import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Banner } from "@/lib/api/index";


export const Route = createFileRoute("/admin/banners")({
  component: AdminBannersPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY: Omit<Banner, "id"> = { title: "", subtitle: "", image: "", cta: "", href: "", bg: "" };

function AdminBannersPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<Banner> & { id?: string } }>({
    open: false, item: EMPTY,
  });

  const { data: banners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["admin", "banners"],
    queryFn: () => client.get("/api/banners").then((r) => unwrap(r)),
  });

  const save = useMutation({
    mutationFn: (item: Partial<Banner> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/banners/${id}`, body).then((r) => r.data)
        : client.post("/api/banners", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "banners"] });
      setModal({ open: false, item: EMPTY });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/banners/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "banners"] }),
  });

  const f = modal.item;
  const set = (k: keyof typeof f, v: string) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Banners</h1>
        <button
          onClick={() => setModal({ open: true, item: { ...EMPTY } })}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((b) => (
            <div
              key={b.id}
              className="relative overflow-hidden rounded-xl border border-border bg-card"
              style={{ backgroundColor: b.bg }}
            >
              <img src={b.image} alt={b.title} className="h-32 w-full object-cover opacity-80" />
              <div className="p-3">
                <p className="font-bold text-foreground">{b.title}</p>
                <p className="text-xs text-muted-foreground">{b.subtitle}</p>
                <p className="mt-1 text-xs text-muted-foreground">→ {b.href}</p>
              </div>
              <div className="absolute right-2 top-2 flex gap-1">
                <button
                  onClick={() => setModal({ open: true, item: { ...b } })}
                  className="rounded bg-white/80 p-1 text-foreground hover:bg-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => del.mutate(b.id)}
                  className="rounded bg-white/80 p-1 text-foreground hover:bg-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{f.id ? "Edit Banner" : "Add Banner"}</h2>
              <button onClick={() => setModal({ open: false, item: EMPTY })}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {(["title", "subtitle", "cta", "href", "bg"] as const).map((k) => (
                <div key={k}>
                  <label className="mb-1 block text-xs font-medium capitalize text-muted-foreground">{k}</label>
                  <input
                    value={(f[k] as string) ?? ""}
                    onChange={(e) => set(k, e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              ))}
              <ImageUpload
                label="Banner Image"
                value={(f.image as string) ?? ""}
                onChange={(url) => set("image", url)}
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
                onClick={() => save.mutate(f as Banner)}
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
