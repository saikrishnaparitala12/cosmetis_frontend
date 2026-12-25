import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Heart,
  Star,
  ShoppingBag,
  ChevronLeft,
  Truck,
  RefreshCw,
  Shield,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { offersApi, productsApi } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import reviewsApi from "@/lib/api/reviews";

export const Route = createFileRoute("/product/$id")({
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsApi.getById(id),
  });
  const { data: related = [] } = useQuery({
    queryKey: ["products", "category", product?.category],
    queryFn: () =>
      product?.category ? productsApi.getByCategory(product.category) : Promise.resolve([]),
    enabled: !!product?.category,
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => reviewsApi.getByProduct(id),
  });
  const { data: offers = [] } = useQuery({
    queryKey: ["offers"],
    queryFn: offersApi.getAll,
  });
  const { add, toggleWish, isWished } = useCart();
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#00AFEF] border-t-transparent" />
      </div>
    );
  if (!product) return <div className="p-6 text-sm text-[#1D1D1D]">Product not found.</div>;

  const images = product.images?.length ? product.images : [""];
  const displayPrice = product.sale_price ?? product.price ?? 0;
  const off =
    product.sale_price && product.price && product.price > product.sale_price
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;

  return (
    <div className="bg-white pb-24 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 md:py-6">
        {/* Breadcrumb */}
        <nav className="mb-4 hidden md:flex items-center gap-1 text-xs text-[#727272]">
          <Link to="/" className="hover:text-[#00AFEF]">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          {product.category && (
            <>
              <Link
                to="/category/$slug"
                params={{ slug: product.category }}
                className="hover:text-[#00AFEF] capitalize"
              >
                {product.category}
              </Link>
              <ChevronRight className="h-3 w-3" />
            </>
          )}
          <span className="text-[#1D1D1D] line-clamp-1">{product.name}</span>
        </nav>

        {/* Mobile back */}
        <div className="relative md:hidden mb-2">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-[#727272]">
            <ChevronLeft className="h-4 w-4" /> Back
          </Link>
        </div>

        <div className="md:grid md:grid-cols-2 md:gap-10">
          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F5F5F5]">
              {images[activeImg] ? (
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-[#F5F5F5]" />
              )}
              <button
                onClick={() => toggleWish(product.id)}
                className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white shadow"
                aria-label="Wishlist"
              >
                <Heart
                  className={`h-5 w-5 ${isWished(product.id) ? "fill-[#F04438] text-[#F04438]" : "text-[#1D1D1D]"}`}
                />
              </button>
              {off > 0 && (
                <span className="absolute bottom-3 left-3 rounded-md bg-[#F04438] px-2 py-1 text-xs font-bold text-white">
                  {off}% OFF
                </span>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto scrollbar-none">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${i === activeImg ? "border-[#00AFEF]" : "border-[#E6E8E7]"}`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="px-0 pt-4 md:pt-0 flex flex-col gap-3">
            {product.brand && (
              <Link
                to="/categories"
                className="text-xs font-bold uppercase tracking-wide text-[#00AFEF] hover:underline"
              >
                {product.brand}
              </Link>
            )}
            <h1 className="text-base font-bold text-[#1D1D1D] md:text-2xl leading-snug">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating != null && product.rating > 0 && (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-0.5 rounded bg-[#59A30E] px-2 py-0.5 text-xs font-bold text-white">
                  {product.rating.toFixed(1)} <Star className="h-3 w-3 fill-white" />
                </span>
                <span className="text-xs text-[#727272]">Verified Reviews</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-[#1D1D1D] md:text-3xl">
                ₹{displayPrice}
              </span>
              {off > 0 && product.price && (
                <>
                  <span className="text-sm text-[#727272] line-through">₹{product.price}</span>
                  <span className="rounded bg-[#EBF5E0] px-2 py-0.5 text-xs font-bold text-[#59A30E]">
                    {off}% off
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#727272]">Inclusive of all taxes</p>

            {/* Stock */}
            {product.stock != null && (
              <p
                className={`text-xs font-semibold ${product.stock > 0 ? "text-[#59A30E]" : "text-[#F04438]"}`}
              >
                {product.stock > 0 ? `✓ In Stock (${product.stock} units left)` : "✗ Out of Stock"}
              </p>
            )}

            {/* Qty selector */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#727272]">Qty:</span>
              <div className="flex items-center rounded-lg border border-[#E6E8E7]">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="grid h-8 w-8 place-items-center text-[#727272] hover:text-[#1D1D1D]"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  className="grid h-8 w-8 place-items-center text-[#727272] hover:text-[#1D1D1D]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Offers */}
            {offers.length > 0 && (
              <div className="rounded-xl border border-[#EBF5E0] bg-[#F8FFF4] p-3">
                <p className="text-xs font-bold text-[#59A30E] mb-1.5">Available Offers</p>
                <ul className="flex flex-col gap-1 text-[11px] text-[#727272]">
                  {offers.map((offer) => (
                    <li key={offer.id}>
                      <span className="text-[#59A30E]">•</span>{" "}
                      <span className="font-semibold text-[#1D1D1D]">{offer.label}</span>
                      {offer.description && <span> · {offer.description}</span>}
                      {offer.discount != null && offer.discount > 0 && (
                        <span className="font-semibold text-[#59A30E]">
                          {" "}
                          · {offer.discount}% OFF
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Delivery */}
            <div className="flex items-center gap-2 rounded-xl border border-[#E6E8E7] p-3">
              <Truck className="h-4 w-4 text-[#00AFEF] shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#1D1D1D]">Free Delivery</p>
                <p className="text-[11px] text-[#727272]">
                  Estimated delivery in 3-5 business days
                </p>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <p className="text-xs font-bold text-[#1D1D1D] mb-1">About this product</p>
                <p className="text-sm leading-relaxed text-[#727272]">{product.description}</p>
              </div>
            )}

            {product.sku && <p className="text-xs text-[#727272]">SKU: {product.sku}</p>}

            {/* Desktop actions */}
            <div className="hidden md:flex gap-3 mt-2">
              <button
                onClick={() => toggleWish(product.id)}
                className="flex-1 rounded-xl border border-[#E6E8E7] py-3 text-sm font-bold text-[#1D1D1D] hover:border-[#00AFEF] hover:text-[#00AFEF] transition-colors flex items-center justify-center gap-2"
              >
                <Heart
                  className={`h-4 w-4 ${isWished(product.id) ? "fill-[#F04438] text-[#F04438]" : ""}`}
                />
                Wishlist
              </button>
              <button
                onClick={() => add(product, qty)}
                disabled={product.stock === 0}
                className="flex-[2] rounded-xl bg-[#00AFEF] py-3 text-sm font-bold text-white hover:bg-[#0099d4] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Bag
              </button>
            </div>

            {/* Trust badges */}
            <div className="hidden md:flex items-center gap-4 pt-2">
              {[
                { icon: <Shield className="h-4 w-4 text-[#59A30E]" />, label: "100% Authentic" },
                { icon: <RefreshCw className="h-4 w-4 text-[#00AFEF]" />, label: "Easy Returns" },
                { icon: <Truck className="h-4 w-4 text-[#F04438]" />, label: "Fast Delivery" },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-1 text-[11px] text-[#727272]">
                  {b.icon} {b.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-base font-extrabold text-[#1D1D1D] md:text-xl">
              Customer Reviews
            </h2>
            <div className="flex flex-col gap-3">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-[#E6E8E7] bg-white p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < r.rating ? "fill-[#F5A623] text-[#F5A623]" : "text-[#E0E0E0]"}`}
                        />
                      ))}
                    </div>
                    {r.title && <span className="text-sm font-bold text-[#1D1D1D]">{r.title}</span>}
                  </div>
                  {r.body && <p className="text-sm text-[#727272] leading-relaxed">{r.body}</p>}
                  <p className="mt-2 text-xs font-semibold text-[#1D1D1D]">
                    {r.reviewer_name || "Anonymous"}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related products */}
        {related.filter((p) => p.id !== id).length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-base font-extrabold text-[#1D1D1D] md:text-xl">
              You May Also Like
            </h2>
            <ProductGrid products={related.filter((p) => p.id !== id).slice(0, 6)} />
          </section>
        )}
      </div>

      {/* Mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-[56px] z-30 flex gap-2 border-t border-[#E6E8E7] bg-white p-3 md:hidden">
        <button
          onClick={() => toggleWish(product.id)}
          className="flex-1 rounded-xl border border-[#E6E8E7] py-3 text-xs font-bold text-[#1D1D1D] flex items-center justify-center gap-1"
        >
          <Heart
            className={`h-4 w-4 ${isWished(product.id) ? "fill-[#F04438] text-[#F04438]" : ""}`}
          />
          Wishlist
        </button>
        <button
          onClick={() => add(product, qty)}
          disabled={product.stock === 0}
          className="flex-[2] rounded-xl bg-[#00AFEF] py-3 text-xs font-bold text-white disabled:opacity-50 flex items-center justify-center gap-1"
        >
          <ShoppingBag className="h-4 w-4" />
          Add to Bag
        </button>
      </div>
    </div>
  );
}
