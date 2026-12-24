import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Trash2, Plus, X, Star, MessageSquare } from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import { MultiImageUpload } from "@/components/admin/MultiImageUpload";
import type { Product } from "@/lib/api/products";
import type { Category } from "@/lib/api/categories";
import type { Brand } from "@/lib/api/index";
import reviewsApi, { type Review } from "@/lib/api/reviews";

export const Route = createFileRoute("/admin/products")({
  component: AdminProductsPage,
});

function unwrap(r: { data: { data?: unknown } }) {
  return (r.data?.data ?? r.data) as never;
}

const EMPTY: Omit<Product, "id"> = {
  name: "", description: "", brand: "", category: "",
  price: 0, sale_price: 0, sku: "", stock: 0,
  rating: 0, featured: false, images: [],
};

function AdminProductsPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [modal, setModal] = useState<{ open: boolean; item: Partial<Product> & { id?: string } }>({
    open: false, item: { ...EMPTY },
  });
  const [selectedParentSlug, setSelectedParentSlug] = useState("");
  const [reviewModal, setReviewModal] = useState<{ open: boolean; productId: string; productName: string } | null>(null);
  const [newReview, setNewReview] = useState({ rating: 5, reviewer_name: "", title: "", body: "" });

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["admin", "products"],
    queryFn: () => client.get("/api/products").then((r) => unwrap(r)),
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["admin", "categories"],
    queryFn: () => client.get("/api/categories").then((r) => unwrap(r)),
  });

  const { data: brands = [] } = useQuery<Brand[]>({
    queryKey: ["admin", "brands"],
    queryFn: () => client.get("/api/brands").then((r) => unwrap(r)),
  });

  const save = useMutation({
    mutationFn: (item: Partial<Product> & { id?: string }) => {
      const { id, ...body } = item;
      return id
        ? client.patch(`/api/products/${id}`, body).then((r) => r.data)
        : client.post("/api/products", body).then((r) => r.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      setModal({ open: false, item: { ...EMPTY } });
    },
  });

  const del = useMutation({
    mutationFn: (id: string) => client.delete(`/api/products/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "products"] }),
  });

  const { data: productReviews = [] } = useQuery<Review[]>({
    queryKey: ["admin", "reviews", reviewModal?.productId],
    queryFn: () => reviewsApi.adminGetByProduct(reviewModal!.productId),
    enabled: !!reviewModal?.productId,
  });

  const addReview = useMutation({
    mutationFn: (payload: { product_id: string; rating: number; reviewer_name?: string; title?: string; body?: string }) =>
      reviewsApi.adminCreate(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "reviews", reviewModal?.productId] });
      setNewReview({ rating: 5, reviewer_name: "", title: "", body: "" });
    },
  });

  const delReview = useMutation({
    mutationFn: (id: string) => reviewsApi.adminDelete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "reviews", reviewModal?.productId] }),
  });

  // parent categories only
  const parentCats = categories.filter((c) => !c.parent_id);

  // sub-categories of the currently selected parent
  const selectedParent = parentCats.find((c) => c.slug === selectedParentSlug) ?? null;
  const subCats = selectedParent
    ? categories.filter((c) => c.parent_id === selectedParent.id)
    : [];

  const f = modal.item;
  const set = (k: keyof typeof f, v: unknown) =>
    setModal((m) => ({ ...m, item: { ...m.item, [k]: v } }));

  // When opening modal for edit, pre-fill selectedParentSlug from existing category
  const openModal = (item: Partial<Product> & { id?: string }) => {
    // find if the saved category slug is a sub-category, and if so set its parent
    const existingCat = categories.find((c) => c.slug === (item.category as string));
    if (existingCat?.parent_id) {
      const parent = categories.find((c) => c.id === existingCat.parent_id);
      setSelectedParentSlug(parent?.slug ?? "");
    } else if (existingCat && !existingCat.parent_id) {
      // saved as parent slug directly
      setSelectedParentSlug(existingCat.slug);
    } else {
      setSelectedParentSlug("");
    }
    setModal({ open: true, item });
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <button
          onClick={() => { setSelectedParentSlug(""); openModal({ ...EMPTY }); }}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Product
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
                <th className="px-4 py-3 text-left">Brand</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-left">Sale Price</th>
                <th className="px-4 py-3 text-left">Stock</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-muted/40">
                  <td className="px-4 py-2">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded bg-muted" />
                    )}
                  </td>
                  <td className="max-w-[180px] truncate px-4 py-2 font-medium">{p.name}</td>
                  <td className="px-4 py-2 text-muted-foreground">{p.brand ?? "—"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{p.category ?? "—"}</td>
                  <td className="px-4 py-2">₹{p.price ?? 0}</td>
                  <td className="px-4 py-2 text-muted-foreground">{p.sale_price ? `₹${p.sale_price}` : "—"}</td>
                  <td className="px-4 py-2">{p.stock ?? 0}</td>
                  <td className="px-4 py-2">
                    <div className="flex gap-2">
                      <button onClick={() => openModal({ ...p })} className="text-muted-foreground hover:text-foreground">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => { setReviewModal({ open: true, productId: p.id, productName: p.name }); setNewReview({ rating: 5, reviewer_name: "", title: "", body: "" }); }}
                        className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-primary"
                      >
                        <MessageSquare className="h-4 w-4" />
                        Reviews
                      </button>
                      <button onClick={() => del.mutate(p.id)} className="text-muted-foreground hover:text-destructive">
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
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{f.id ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => { setModal({ open: false, item: { ...EMPTY } }); setSelectedParentSlug(""); }}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Name */}
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Name *</label>
                <input
                  value={(f.name as string) ?? ""}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* 1. Brand */}
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Brand *</label>
                <select
                  value={(f.brand as string) ?? ""}
                  onChange={(e) => set("brand", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">— Select Brand —</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>

              {/* 2. Parent Category */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Category *</label>
                <select
                  value={selectedParentSlug}
                  onChange={(e) => {
                    setSelectedParentSlug(e.target.value);
                    // reset sub-category when parent changes
                    set("category", e.target.value);
                  }}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">— Select Category —</option>
                  {parentCats.map((c) => (
                    <option key={c.id} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* 3. Sub-category — only shown when parent has sub-categories */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Sub-category
                  {!selectedParentSlug && <span className="ml-1 text-[#9E9E9E]">(select category first)</span>}
                </label>
                <select
                  value={(f.category as string) ?? ""}
                  onChange={(e) => set("category", e.target.value)}
                  disabled={!selectedParentSlug || subCats.length === 0}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {subCats.length === 0 ? (
                    <option value="">
                      {selectedParentSlug ? "No sub-categories" : "— Select category first —"}
                    </option>
                  ) : (
                    <>
                      <option value={selectedParentSlug}>— All {selectedParent?.name} —</option>
                      {subCats.map((s) => (
                        <option key={s.id} value={s.slug}>{s.name}</option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              {/* SKU */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">SKU</label>
                <input
                  value={(f.sku as string) ?? ""}
                  onChange={(e) => set("sku", e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Stock */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Stock</label>
                <input
                  type="number"
                  value={(f.stock as number) ?? 0}
                  onChange={(e) => set("stock", Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Price (₹) *</label>
                <input
                  type="number"
                  value={(f.price as number) ?? 0}
                  onChange={(e) => set("price", Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Sale Price */}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Sale Price (₹)</label>
                <input
                  type="number"
                  value={(f.sale_price as number) ?? 0}
                  onChange={(e) => set("sale_price", Number(e.target.value))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Description */}
              <div className="col-span-2">
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Description</label>
                <textarea
                  value={(f.description as string) ?? ""}
                  onChange={(e) => set("description", e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Images */}
              <div className="col-span-2">
                <MultiImageUpload
                  value={(f.images as string[]) ?? []}
                  onChange={(urls) => set("images", urls)}
                />
              </div>

              {/* Featured */}
              <div className="col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured"
                  checked={(f.featured as boolean) ?? false}
                  onChange={(e) => set("featured", e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <label htmlFor="featured" className="text-sm font-medium text-foreground">
                  Featured product
                </label>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => { setModal({ open: false, item: { ...EMPTY } }); setSelectedParentSlug(""); }}
                className="rounded-lg border border-border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => save.mutate(f as Product)}
                disabled={save.isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
              >
                {save.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
      {reviewModal?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Reviews — {reviewModal.productName}</h2>
              <button onClick={() => setReviewModal(null)}><X className="h-5 w-5" /></button>
            </div>

            {/* Add review form */}
            <div className="mb-5 rounded-lg border border-border p-4 space-y-3">
              <p className="text-sm font-semibold">Add Review</p>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Reviewer Name</label>
                <input
                  value={newReview.reviewer_name}
                  onChange={(e) => setNewReview((r) => ({ ...r, reviewer_name: e.target.value }))}
                  placeholder="e.g. Priya S."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Rating (1–5)</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <button key={n} type="button" onClick={() => setNewReview((r) => ({ ...r, rating: n }))}>
                      <Star className={`h-5 w-5 ${n <= newReview.rating ? "fill-[#F5A623] text-[#F5A623]" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Title</label>
                <input
                  value={newReview.title}
                  onChange={(e) => setNewReview((r) => ({ ...r, title: e.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Review Body</label>
                <textarea
                  value={newReview.body}
                  onChange={(e) => setNewReview((r) => ({ ...r, body: e.target.value }))}
                  rows={3}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                onClick={() => addReview.mutate({ product_id: reviewModal.productId, ...newReview })}
                disabled={addReview.isPending}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
              >
                {addReview.isPending ? "Adding…" : "Add Review"}
              </button>
            </div>

            {/* Existing reviews */}
            <div className="space-y-3">
              {productReviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
              {productReviews.map((r) => (
                <div key={r.id} className="flex items-start justify-between gap-2 rounded-lg border border-border p-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-[#F5A623] text-[#F5A623]" : "text-muted-foreground"}`} />
                        ))}
                      </div>
                      <span className="text-xs font-bold">{r.reviewer_name || "Anonymous"}</span>
                    </div>
                    {r.title && <p className="text-xs font-semibold">{r.title}</p>}
                    {r.body && <p className="text-xs text-muted-foreground">{r.body}</p>}
                  </div>
                  <button onClick={() => delReview.mutate(r.id)} className="shrink-0 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
