import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Category } from "@/lib/api/categories";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY: Omit<Category, "id"> = { slug: "", name: "", image: "" };

function AdminCategoriesPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<Category> & { id?: string } }>({
    open: false, item: { ...EMPTY },
  });

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["admin", "categories"],
    queryFn: () => client.get("/api/categories").then((r) => unwrap(r)),
  });

  const save = useMutation({
    mutationFn: (item: Partial<Category> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/categories/${id}`, body).then((r) => r.data)
        : client.post("/api/categories", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      setModal({ open: false, item: { ...EMPTY } });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/categories/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });

  const f = modal.item;
  const set = (k: keyof typeof f, v: string) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button
          onClick={() => setModal({ open: true, item: { ...EMPTY } })}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Image</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Slug</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-muted/40">
                  <td className="px-4 py-2">
                    {c.image ? (
                      <img src={c.image} alt="" className="h-10 w-10 rounded-full object-cover bg-muted" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-muted" />
                    )}
                  </td>
                  <td className="px-4 py-2 font-medium">{c.name}</td>
                  <td className="px-4 py-2 text-muted-foreground">{c.slug}</td>
                  <td className="px-4 py-2">
                    <div className="flex gap-2">
                      <button onClick={() => setModal({ open: true, item: { ...c } })} className="text-muted-foreground hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => del.mutate(c.id)} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{f.id ? "Edit Category" : "Add Category"}</h2>
              <button onClick={() => setModal({ open: false, item: { ...EMPTY } })}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {(["name", "slug"] as const).map((k) => (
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
                label="Image"
                value={(f.image as string) ?? ""}
                onChange={(url) => set("image", url)}
              />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setModal({ open: false, item: { ...EMPTY } })} className="rounded-lg border border-border px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                onClick={() => save.mutate(f as Category)}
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
