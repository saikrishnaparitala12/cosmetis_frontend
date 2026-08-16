import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  MessageSquare,
  Package,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { getAdminClient } from "@/lib/api/admin";
import reviewsApi, { type Review } from "@/lib/api/reviews";
import type { Product } from "@/lib/api/products";

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviewsPage,
});

type ReviewForm = {
  rating: number;
  reviewer_name: string;
  title: string;
  body: string;
};

type ProductStats = {
  count: number;
  avg: number | null;
};

const EMPTY_REVIEW: ReviewForm = {
  rating: 5,
  reviewer_name: "",
  title: "",
  body: "",
};

function unwrap<T>(r: { data: { data?: T } | T }) {
  const data = r.data as { data?: T };
  return (data?.data ?? r.data) as T;
}

function formatRating(value?: number | null) {
  if (value == null || Number.isNaN(value) || value <= 0) return "Not set";
  return value.toFixed(1);
}

function getImage(product?: Product | null) {
  return product?.images?.[0] ?? "";
}

function getProductStats(reviews: Review[]): ProductStats {
  if (!reviews.length) return { count: 0, avg: null };
  const avg = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return { count: reviews.length, avg };
}

function Stars({
  value,
  size = "h-4 w-4",
}: {
  value: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= value
              ? "fill-[#F5A623] text-[#F5A623]"
              : "text-muted-foreground/45"
          }`}
        />
      ))}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-foreground">{value}</p>
    </div>
  );
}

function AdminReviewsPage() {
  const qc = useQueryClient();
  const client = getAdminClient();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ratingDraft, setRatingDraft] = useState("");
  const [newReview, setNewReview] = useState<ReviewForm>({ ...EMPTY_REVIEW });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["admin", "products"],
    queryFn: () => client.get("/api/products").then((r) => unwrap<Product[]>(r)),
  });

  const { data: reviews = [], isLoading: reviewsLoading } = useQuery<Review[]>({
    queryKey: ["admin", "reviews"],
    queryFn: () => reviewsApi.adminGetAll(),
  });

  const reviewsByProduct = useMemo(() => {
    const grouped = new Map<string, Review[]>();
    reviews.forEach((review) => {
      const list = grouped.get(review.product_id) ?? [];
      list.push(review);
      grouped.set(review.product_id, list);
    });
    return grouped;
  }, [reviews]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) =>
      [
        product.name,
        product.brand,
        product.category,
        product.sku,
      ].some((value) => value?.toLowerCase().includes(q)),
    );
  }, [products, search]);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedId) ?? null,
    [products, selectedId],
  );

  const selectedReviews = selectedProduct
    ? reviewsByProduct.get(selectedProduct.id) ?? []
    : [];
  const selectedStats = getProductStats(selectedReviews);
  const totalReviewStats = getProductStats(reviews);
  const productsWithDisplayRating = products.filter((product) => (product.rating ?? 0) > 0).length;

  useEffect(() => {
    if (!selectedId && filteredProducts.length) {
      setSelectedId(filteredProducts[0].id);
    }
  }, [filteredProducts, selectedId]);

  useEffect(() => {
    setRatingDraft(selectedProduct?.rating ? String(selectedProduct.rating) : "");
    setNewReview({ ...EMPTY_REVIEW });
  }, [selectedProduct?.id, selectedProduct?.rating]);

  const saveRating = useMutation({
    mutationFn: ({ id, rating }: { id: string; rating: number }) =>
      client.patch(`/api/products/${id}`, { rating }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "products"] }),
  });

  const addReview = useMutation({
    mutationFn: (payload: ReviewForm & { product_id: string }) =>
      reviewsApi.adminCreate(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "reviews"] });
      setNewReview({ ...EMPTY_REVIEW });
    },
  });

  const delReview = useMutation({
    mutationFn: (id: string) => reviewsApi.adminDelete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "reviews"] }),
  });

  function updateReviewForm<K extends keyof ReviewForm>(key: K, value: ReviewForm[K]) {
    setNewReview((review) => ({ ...review, [key]: value }));
  }

  function normalizedRating() {
    const value = Number(ratingDraft);
    if (!Number.isFinite(value)) return 0;
    return Math.min(5, Math.max(0, Math.round(value * 10) / 10));
  }

  function submitRating() {
    if (!selectedProduct) return;
    saveRating.mutate({ id: selectedProduct.id, rating: normalizedRating() });
  }

  function useReviewAverage() {
    if (!selectedStats.avg) return;
    setRatingDraft(selectedStats.avg.toFixed(1));
    if (selectedProduct) {
      saveRating.mutate({ id: selectedProduct.id, rating: Number(selectedStats.avg.toFixed(1)) });
    }
  }

  function submitReview() {
    if (!selectedProduct) return;
    addReview.mutate({
      product_id: selectedProduct.id,
      ...newReview,
      reviewer_name: newReview.reviewer_name.trim(),
      title: newReview.title.trim(),
      body: newReview.body.trim(),
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reviews & Ratings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage product ratings and customer review text from the admin sidebar.
          </p>
        </div>
        {selectedProduct && (
          <Link
            to="/product/$id"
            params={{ id: selectedProduct.id }}
            target="_blank"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            View Product
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Products" value={products.length} />
        <StatCard label="Reviews" value={reviews.length} />
        <StatCard label="Average Review" value={formatRating(totalReviewStats.avg)} />
        <StatCard label="Products Rated" value={`${productsWithDisplayRating}/${products.length}`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="min-w-0 rounded-xl border border-border bg-card">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground">Product Rating List</h2>
              <p className="text-xs text-muted-foreground">
                Select a product to add reviews or update its displayed rating.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
                className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          {productsLoading ? (
            <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
              Loading products...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
              <Package className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">No products found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Product</th>
                    <th className="px-4 py-3 text-left">Brand</th>
                    <th className="px-4 py-3 text-left">Display Rating</th>
                    <th className="px-4 py-3 text-left">Review Avg</th>
                    <th className="px-4 py-3 text-left">Reviews</th>
                    <th className="px-4 py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProducts.map((product) => {
                    const productReviews = reviewsByProduct.get(product.id) ?? [];
                    const stats = getProductStats(productReviews);
                    const selected = selectedProduct?.id === product.id;

                    return (
                      <tr
                        key={product.id}
                        className={selected ? "bg-primary/5" : "hover:bg-muted/40"}
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedId(product.id)}
                            className="flex max-w-[320px] items-center gap-3 text-left"
                          >
                            {getImage(product) ? (
                              <img
                                src={getImage(product)}
                                alt=""
                                className="h-11 w-11 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-muted">
                                <Package className="h-4 w-4 text-muted-foreground" />
                              </span>
                            )}
                            <span className="min-w-0">
                              <span className="block truncate font-semibold text-foreground">
                                {product.name}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">
                                {product.category || product.sku || "Uncategorized"}
                              </span>
                            </span>
                          </button>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {product.brand || "-"}
                        </td>
                        <td className="px-4 py-3">
                          {(product.rating ?? 0) > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#388E3C] px-2 py-1 text-xs font-bold text-white">
                              {formatRating(product.rating)}
                              <Star className="h-3 w-3 fill-white" />
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not set</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {stats.avg ? (
                            <span className="font-semibold text-foreground">
                              {stats.avg.toFixed(1)}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{stats.count}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedId(product.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="rounded-xl border border-border bg-card">
          {!selectedProduct ? (
            <div className="flex h-80 flex-col items-center justify-center gap-3 p-6 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">Select a product</p>
            </div>
          ) : (
            <div className="flex max-h-[calc(100vh-7rem)] flex-col">
              <div className="border-b border-border p-4">
                <div className="flex items-start gap-3 pr-8">
                  {getImage(selectedProduct) ? (
                    <img
                      src={getImage(selectedProduct)}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-muted">
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-2 text-base font-bold text-foreground">
                      {selectedProduct.name}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {selectedProduct.brand || "No brand"} · {selectedProduct.category || "No category"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="text-xs text-muted-foreground">Display Rating</p>
                    <p className="mt-1 text-xl font-extrabold text-foreground">
                      {formatRating(selectedProduct.rating)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="text-xs text-muted-foreground">Review Average</p>
                    <p className="mt-1 text-xl font-extrabold text-foreground">
                      {formatRating(selectedStats.avg)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 overflow-y-auto p-4">
                <section className="rounded-lg border border-border bg-background p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-foreground">Product Display Rating</h3>
                    {selectedStats.avg != null && (
                      <button
                        type="button"
                        onClick={useReviewAverage}
                        disabled={saveRating.isPending}
                        className="text-xs font-bold text-primary hover:underline disabled:opacity-60"
                      >
                        Use review avg
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={0}
                      max={5}
                      step={0.1}
                      value={ratingDraft}
                      onChange={(event) => setRatingDraft(event.target.value)}
                      placeholder="0.0"
                      className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={submitRating}
                      disabled={saveRating.isPending}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" />
                      Save
                    </button>
                  </div>
                </section>

                <section className="rounded-lg border border-border bg-background p-4">
                  <h3 className="mb-3 text-sm font-bold text-foreground">Add Review</h3>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        Rating
                      </span>
                      <div className="flex items-center gap-2">
                        <Stars value={newReview.rating} size="h-6 w-6" />
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() => updateReviewForm("rating", rating)}
                              className={`grid h-7 w-7 place-items-center rounded-md border text-xs font-bold ${
                                newReview.rating === rating
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-card text-muted-foreground hover:bg-muted"
                              }`}
                            >
                              {rating}
                            </button>
                          ))}
                        </div>
                      </div>
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        Reviewer Name
                      </span>
                      <input
                        value={newReview.reviewer_name}
                        onChange={(event) => updateReviewForm("reviewer_name", event.target.value)}
                        placeholder="Customer name"
                        className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        Title
                      </span>
                      <input
                        value={newReview.title}
                        onChange={(event) => updateReviewForm("title", event.target.value)}
                        placeholder="Review title"
                        className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-muted-foreground">
                        Review
                      </span>
                      <textarea
                        value={newReview.body}
                        onChange={(event) => updateReviewForm("body", event.target.value)}
                        rows={3}
                        placeholder="Write the review"
                        className="w-full resize-none rounded-lg border border-border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={submitReview}
                      disabled={addReview.isPending}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" />
                      {addReview.isPending ? "Saving..." : "Add Review"}
                    </button>
                  </div>
                </section>

                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground">Reviews</h3>
                    <span className="text-xs text-muted-foreground">
                      {selectedStats.count} total
                    </span>
                  </div>

                  {reviewsLoading ? (
                    <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                      Loading reviews...
                    </div>
                  ) : selectedReviews.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                      No reviews yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedReviews.map((review) => (
                        <article
                          key={review.id}
                          className="rounded-lg border border-border bg-background p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                <Stars value={review.rating} size="h-3.5 w-3.5" />
                                <span className="text-xs font-bold text-foreground">
                                  {review.reviewer_name || "Anonymous"}
                                </span>
                                {review.created_at && (
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(review.created_at).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                )}
                              </div>
                              {review.title && (
                                <p className="text-sm font-semibold text-foreground">
                                  {review.title}
                                </p>
                              )}
                              {review.body && (
                                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                  {review.body}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => delReview.mutate(review.id)}
                              disabled={delReview.isPending}
                              className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-60"
                              aria-label="Delete review"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
