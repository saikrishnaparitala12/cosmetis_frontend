import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, Minus, Plus, Star } from "lucide-react";
import type { Product } from "@/lib/api/products";
import { useCart } from "@/contexts/CartContext";

export function ProductCard({ product }: { product: Product }) {
  const { toggleWish, isWished, add, items, setQty } = useCart();
  const [imageFailed, setImageFailed] = useState(false);
  const wished = isWished(product.id);
  const image = product.images?.[0] ?? "";
  const discount =
    product.sale_price && product.price && product.price > product.sale_price
      ? Math.round(((product.price - product.sale_price) / product.price) * 100)
      : 0;
  const displayPrice = product.sale_price ?? product.price ?? 0;
  const cartLine = items.find((item) => item.product.id === product.id);
  const quantity = items
    .filter((item) => item.product.id === product.id)
    .reduce((sum, item) => sum + item.qty, 0);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-md border border-[#E4E4E4] bg-white transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(0,0,0,.08)]">
      <div className="relative aspect-square overflow-hidden bg-[#F6F7F7]">
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          aria-label={`View ${product.name}`}
          className="absolute inset-0 block"
        >
          {image && !imageFailed ? (
            <>
              <img
                src={image}
                alt={product.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.035]"
              />
              {product.images?.[1] && !imageFailed && (
                <img
                  src={product.images[1]}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />
              )}
            </>
          ) : (
            <div className="grid h-full place-items-center px-4 text-center text-xs font-medium text-[#777777]">
              {product.name}
            </div>
          )}
        </Link>
        {(product.tag || discount > 0) && (
          <div className="absolute left-2 top-2 flex max-w-[calc(100%-3rem)] flex-wrap gap-1">
            {product.tag && (
              <span className="rounded-sm bg-[#FFC300] px-2 py-1 text-[9px] font-bold text-[#1D1D1D]">
                {product.tag}
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-sm bg-[#E53935] px-2 py-1 text-[9px] font-bold text-white">
                {discount}% OFF
              </span>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={
            wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`
          }
          aria-pressed={wished}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-[#1D1D1D] shadow-sm transition hover:scale-105 hover:text-[#D2354F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AFEF]"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-[#D2354F] text-[#D2354F]" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5 md:p-3">
        {product.category && (
          <p className="mb-1 line-clamp-1 text-[10px] font-semibold text-[#4F4F4F]">
            {product.category.replaceAll("-", " ")}
          </p>
        )}
        {product.brand && (
          <p className="mb-1 line-clamp-1 text-[9px] font-semibold uppercase tracking-[.08em] text-[#777777]">
            {product.brand}
          </p>
        )}
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          className="line-clamp-2 min-h-[2.5em] text-[11px] font-semibold leading-[1.25] text-[#1D1D1D] hover:text-[#008BC3] md:text-xs"
        >
          {product.name}
        </Link>
        {product.size && <p className="mt-1 text-[10px] text-[#4F4F4F]">{product.size}</p>}
        {typeof product.rating === "number" && product.rating > 0 && (
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[#4F4F4F]">
            <span className="inline-flex items-center gap-0.5 rounded-sm bg-[#108474] px-1.5 py-0.5 font-bold text-white">
              {product.rating.toFixed(1)}
              <Star className="h-2.5 w-2.5 fill-white" />
            </span>
            {typeof product.reviews_count === "number" && (
              <span>{product.reviews_count.toLocaleString("en-IN")} demo reviews</span>
            )}
          </div>
        )}
        <div className="mt-auto flex min-h-9 flex-wrap items-baseline gap-x-1.5 pt-2">
          <span className="text-sm font-bold text-[#1D1D1D]">
            ₹{displayPrice.toLocaleString("en-IN")}
          </span>
          {discount > 0 && typeof product.price === "number" && (
            <span className="text-[10px] text-[#777777] line-through">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
          )}
        </div>
        {quantity > 0 ? (
          <div className="mt-2 flex h-9 items-center justify-between overflow-hidden rounded-md border border-[#D6D6D6] bg-white">
            <button
              type="button"
              onClick={() =>
                setQty(product.id, Math.max(0, (cartLine?.qty ?? 0) - 1), cartLine?.variant?.id)
              }
              aria-label={`Decrease ${product.name} quantity`}
              className="grid h-full w-10 place-items-center text-[#1D1D1D] hover:bg-[#F6F7F7]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="text-xs font-bold text-[#1D1D1D]">{quantity}</span>
            <button
              type="button"
              onClick={() => setQty(product.id, (cartLine?.qty ?? 0) + 1, cartLine?.variant?.id)}
              aria-label={`Increase ${product.name} quantity`}
              className="grid h-full w-10 place-items-center text-[#1D1D1D] hover:bg-[#F6F7F7]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => add(product)}
            disabled={product.stock === 0}
            className="mt-2 flex h-9 w-full items-center justify-center rounded-md border border-[#00AEEF] bg-white px-2 text-[11px] font-bold text-[#00AEEF] transition hover:bg-[#00AEEF] hover:text-white disabled:cursor-not-allowed disabled:border-[#D6D6D6] disabled:bg-[#F6F7F7] disabled:text-[#4F4F4F]"
          >
            {product.stock === 0 ? "Out of stock" : "Add to cart"}
          </button>
        )}
      </div>
    </article>
  );
}
