import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/lib/api/products";
import { useCart } from "@/contexts/CartContext";

// Banner label colors matching screenshot
const BANNER_COLORS: Record<string, { bg: string; text: string }> = {
  bestseller: { bg: "#F04438", text: "#fff" },
  featured: { bg: "#388E3C", text: "#fff" },
  new: { bg: "#00AFEF", text: "#fff" },
  sale: { bg: "#FF6D00", text: "#fff" },
};

function getBannerLabel(product: Product): { label: string; bg: string; text: string } | null {
  if (product.featured) return { label: "Best Seller", ...BANNER_COLORS.bestseller };
  const off =
    product.sale_price && product.price && product.price > product.sale_price
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;
  if (off >= 20) return { label: "Most Loved", ...BANNER_COLORS.featured };
  return null;
}

export function ProductCard({ product }: { product: Product }) {
  const { toggleWish, isWished, add } = useCart();
  const wished = isWished(product.id);
  const image = product.images?.[0] ?? "";
  const off =
    product.sale_price && product.price && product.price > product.sale_price
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;
  const displayPrice = product.sale_price ?? product.price ?? 0;
  const banner = getBannerLabel(product);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-[#EBEBEB] bg-white hover:shadow-md transition-shadow duration-200">
      {/* Colored top banner label */}
      {banner && (
        <div
          className="flex items-center justify-between px-2.5 py-1"
          style={{ backgroundColor: banner.bg }}
        >
          <span className="text-[10px] font-bold" style={{ color: banner.text }}>
            {banner.label}
          </span>
          {product.category && (
            <span className="text-[10px] font-medium truncate max-w-[60%]" style={{ color: banner.text, opacity: 0.85 }}>
              {product.category}
            </span>
          )}
        </div>
      )}

      {/* Image */}
      <Link
        to="/product/$id"
        params={{ id: product.id }}
        className="relative block overflow-hidden bg-[#F7F7F7]"
        style={{ aspectRatio: "1/1" }}
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[#F7F7F7]" />
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggleWish(product.id); }}
          aria-label="Wishlist"
          className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm"
        >
          <Heart className={`h-3.5 w-3.5 ${wished ? "fill-[#F04438] text-[#F04438]" : "text-[#9E9E9E]"}`} />
        </button>
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col px-2.5 pt-2 pb-2.5 gap-0.5">
        {/* Category label */}
        {product.category && (
          <p className="text-[10px] font-semibold text-[#727272] truncate">{product.category}</p>
        )}

        {/* Name */}
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          className="line-clamp-2 text-[12px] font-bold text-[#1D1D1D] leading-snug"
          style={{ minHeight: "2.4rem" }}
        >
          {product.name}
        </Link>

        {/* Short description */}
        {product.description && (
          <p className="text-[10px] text-[#727272] line-clamp-1 leading-snug">{product.description}</p>
        )}

        {/* Rating */}
        {product.rating != null && product.rating > 0 && (
          <div className="flex items-center gap-1 mt-0.5">
            <span className="inline-flex items-center gap-0.5 rounded bg-[#388E3C] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {product.rating.toFixed(1)} <Star className="h-2.5 w-2.5 fill-white" />
            </span>
            {product.reviews_count != null && (
              <span className="text-[10px] text-[#9E9E9E]">{product.reviews_count} Reviews</span>
            )}
          </div>
        )}

        {/* Size/weight */}
        {product.size && (
          <p className="text-[10px] text-[#727272] mt-0.5">{product.size}</p>
        )}

        {/* Price row */}
        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
          <span className="text-[13px] font-extrabold text-[#1D1D1D]">₹{displayPrice}</span>
          {off > 0 && product.price && (
            <span className="text-[11px] text-[#9E9E9E] line-through">₹{product.price}</span>
          )}
          {off > 0 && (
            <span className="text-[11px] font-bold text-[#FF6D00]">{off}% OFF</span>
          )}
        </div>

        {/* Add to cart — solid blue */}
        <button
          type="button"
          onClick={() => add(product)}
          disabled={product.stock === 0}
          className="mt-2 flex h-9 items-center justify-center rounded-lg bg-[#00AFEF] text-[12px] font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {product.stock === 0 ? "Out of Stock" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
