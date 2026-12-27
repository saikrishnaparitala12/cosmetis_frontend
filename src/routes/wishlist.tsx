import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { useCart } from "@/contexts/CartContext";
import { ProductGrid } from "@/features/products/components/ProductGrid";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Beauty Boutique" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist } = useCart();
  const { data = [] } = useQuery({
    queryKey: ["demo-products"],
    queryFn: commerceRepository.getProducts,
  });
  const items = data.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-white min-h-full">
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
        <div className="mb-4 flex items-center gap-2">
          <Heart className="h-5 w-5 text-[#F04438]" />
          <h1 className="text-base font-extrabold text-[#1D1D1D] md:text-xl">
            My Wishlist <span className="text-[#727272] font-normal">({items.length})</span>
          </h1>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="grid h-24 w-24 place-items-center rounded-full bg-[#FFF0F0]">
              <Heart className="h-12 w-12 text-[#F04438]" />
            </div>
            <h2 className="text-base font-bold text-[#1D1D1D]">Your wishlist is empty</h2>
            <p className="text-sm text-[#727272]">
              Save items you love and come back to them anytime.
            </p>
            <Link
              to="/"
              className="rounded-full bg-[#00AFEF] px-6 py-2.5 text-xs font-bold uppercase text-white hover:bg-[#0099d4] transition-colors"
            >
              Discover Products
            </Link>
          </div>
        ) : (
          <ProductGrid products={items} />
        )}
      </div>
    </div>
  );
}
