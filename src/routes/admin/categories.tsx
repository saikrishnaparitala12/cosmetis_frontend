import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Pencil, Trash2, Plus, X, ChevronRight } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Category } from "@/lib/api/categories";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY_CAT: Omit<Category, "id"> = { slug: "", name: "", image: "", parent_id: null };

type ModalState = {
  open: boolean;
  item: Partial<Category> & { id?: string };
  parentId: string | null; // which parent this sub belongs to (null = editing a parent)
};

function AdminCategoriesPage() {
  const qc = useQueryClient();
  const client = getAdminClient();

  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>({ open: false, item: { ...EMPTY_CAT }, parentId: null });

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["admin", "categories"],
    queryFn: () => client.get("/api/categories").then((r) => unwrap(r)),
  });

  const parents = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);

  const subCategoriesOf = (parentId: string) =>
    categories.filter((c) => c.parent_id === parentId);

  const selectedParent = parents.find((p) => p.id === selectedParentId) ?? parents[0] ?? null;
  const activeSubs = selectedParent ? subCategoriesOf(selectedParent.id) : [];

  const save = useMutation({
    mutationFn: (item: Partial<Category> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/categories/${id}`, body).then((r) => r.data)
        : client.post("/api/categories", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      setModal({ open: false, item: { ...EMPTY_CAT }, parentId: null });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/categories/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });

  const openAddParent = () =>
    setModal({ open: true, item: { ...EMPTY_CAT, parent_id: null }, parentId: null });

  const openEditParent = (cat: Category) =>
    setModal({ open: true, item: { ...cat, parent_id: null }, parentId: null });

  const openAddSub = (parentId: string) =>
    setModal({ open: true, item: { ...EMPTY_CAT, parent_id: parentId }, parentId });

  const openEditSub = (sub: Category) =>
    setModal({ open: true, item: { ...sub }, parentId: sub.parent_id ?? null });

  const f = modal.item;
  const set = (k: keyof typeof f, v: string) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  const isSubModal = modal.parentId !== null;

  return (
    <div>
      {/* ── Header ── */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage parent categories and their sub-categories
          </p>
        </div>
        <button
          onClick={openAddParent}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="flex gap-4 min-h-[500px]">

          {/* ── Left panel: Parent categories ── */}
          <div className="w-64 shrink-0 rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border bg-muted px-4 py-2.5">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Parent Categories ({parents.length})
              </p>
            </div>
            <div className="divide-y divide-border">
              {parents.length === 0 && (
                <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                  No categories yet. Add one!
                </p>
              )}
              {parents.map((p) => {
                const subCount = subCategoriesOf(p.id).length;
                const isActive = (selectedParentId ?? parents[0]?.id) === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedParentId(p.id)}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-3 transition-colors ${
                      isActive ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/50 border-l-2 border-transparent"
                    }`}
                  >
                    {/* Image */}
                    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
                      {p.image ? (
                        <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-muted-foreground">
                          {p.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </span>

                    {/* Name + count */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                        {p.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {subCount} sub-{subCount === 1 ? "category" : "categories"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => openEditParent(p)}
                        className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => del.mutate(p.id)}
                        className="grid h-6 w-6 place-items-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <ChevronRight className={`h-4 w-4 shrink-0 text-muted-foreground ${isActive ? "text-primary" : ""}`} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Right panel: Sub-categories of selected parent ── */}
          <div className="flex-1 rounded-xl border border-border bg-card overflow-hidden">
            {!selectedParent ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-sm text-muted-foreground">Select a category to manage its sub-categories</p>
              </div>
            ) : (
              <>
                {/* Panel header */}
                <div className="flex items-center justify-between border-b border-border bg-muted px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    {selectedParent.image && (
                      <img src={selectedParent.image} alt="" className="h-6 w-6 rounded object-cover" />
                    )}
                    <p className="text-sm font-bold text-foreground">
                      {selectedParent.name}
                      <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                        — Sub-categories ({activeSubs.length})
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => openAddSub(selectedParent.id)}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Sub-category
                  </button>
                </div>

                {/* Sub-category grid */}
                {activeSubs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 py-16">
                    <p className="text-sm text-muted-foreground">
                      No sub-categories under <strong>{selectedParent.name}</strong> yet.
                    </p>
                    <button
                      onClick={() => openAddSub(selectedParent.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-dashed border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/5"
                    >
                      <Plus className="h-4 w-4" />
                      Add first sub-category
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {activeSubs.map((sub) => (
                      <div
                        key={sub.id}
                        className="group relative flex flex-col items-center gap-2 rounded-xl border border-border bg-background p-3 hover:border-primary hover:shadow-sm transition-all"
                      >
                        {/* Image */}
                        <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-xl bg-muted">
                          {sub.image ? (
                            <img src={sub.image} alt={sub.name} className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-lg font-bold text-muted-foreground">
                              {sub.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </span>

                        <p className="text-center text-xs font-semibold text-foreground leading-tight">
                          {sub.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{sub.slug}</p>

                        {/* Hover actions */}
                        <div className="absolute right-1.5 top-1.5 hidden gap-1 group-hover:flex">
                          <button
                            onClick={() => openEditSub(sub)}
                            className="grid h-6 w-6 place-items-center rounded-md bg-white border border-border text-muted-foreground shadow-sm hover:text-foreground"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => del.mutate(sub.id)}
                            className="grid h-6 w-6 place-items-center rounded-md bg-white border border-border text-muted-foreground shadow-sm hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Add more tile */}
                    <button
                      onClick={() => openAddSub(selectedParent.id)}
                      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background p-3 text-muted-foreground hover:border-primary hover:text-primary transition-colors min-h-[110px]"
                    >
                      <Plus className="h-6 w-6" />
                      <span className="text-xs font-semibold">Add Sub-category</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Modal: Add/Edit parent OR sub-category ── */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  {f.id
                    ? `Edit ${isSubModal ? "Sub-category" : "Category"}`
                    : `Add ${isSubModal ? "Sub-category" : "Category"}`}
                </h2>
                {isSubModal && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Under: <strong>{parents.find((p) => p.id === modal.parentId)?.name}</strong>
                  </p>
                )}
              </div>
              <button onClick={() => setModal({ open: false, item: { ...EMPTY_CAT }, parentId: null })}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Name *</label>
                <input
                  value={(f.name as string) ?? ""}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder={isSubModal ? "e.g. Face Wash, Face Cream" : "e.g. Face, Hair, Body"}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Slug *</label>
                <input
                  value={(f.slug as string) ?? ""}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder={isSubModal ? "e.g. face-wash" : "e.g. face"}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <ImageUpload
                label="Image"
                value={(f.image as string) ?? ""}
                onChange={(url) => set("image", url)}
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setModal({ open: false, item: { ...EMPTY_CAT }, parentId: null })}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => save.mutate(f as Category)}
                disabled={save.isPending || !f.name || !f.slug}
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
