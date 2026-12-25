import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/api/products";

export interface CartItem {
  product: Product;
  qty: number;
}

interface CartCtx {
  items: CartItem[];
  wishlist: string[];
  add: (p: Product, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  toggleWish: (id: string) => void;
  isWished: (id: string) => boolean;
  count: number;
  subtotal: number;
  mrpTotal: number;
  toast: { name: string; image: string } | null;
  dismissToast: () => void;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const Ctx = createContext<CartCtx | null>(null);
const CART_KEY = "mamaearth_cart_v1";
const WISH_KEY = "mamaearth_wish_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toast, setToast] = useState<{ name: string; image: string } | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const dismissToast = useCallback(() => setToast(null), []);
  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const c = localStorage.getItem(CART_KEY);
      if (c) setItems(JSON.parse(c));
      const w = localStorage.getItem(WISH_KEY);
      if (w) setWishlist(JSON.parse(w));
    } catch {
      // Ignore malformed browser storage and keep the cart available for this session.
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const value = useMemo<CartCtx>(() => {
    const add = (p: Product, qty = 1) => {
      setItems((prev) => {
        const found = prev.find((i) => i.product.id === p.id);
        if (found) return prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + qty } : i));
        return [...prev, { product: p, qty }];
      });
      setToast({ name: p.name, image: p.images?.[0] ?? "" });
      setTimeout(() => setToast(null), 3000);
      setCartDrawerOpen(true);
    };
    const remove = (id: string) => setItems((prev) => prev.filter((i) => i.product.id !== id));
    const setQty = (id: string, qty: number) =>
      setItems((prev) =>
        qty <= 0
          ? prev.filter((i) => i.product.id !== id)
          : prev.map((i) => (i.product.id === id ? { ...i, qty } : i)),
      );
    const clear = () => setItems([]);
    const toggleWish = (id: string) =>
      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    const isWished = (id: string) => wishlist.includes(id);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce(
      (s, i) => s + (i.product.sale_price ?? i.product.price ?? 0) * i.qty,
      0,
    );
    const mrpTotal = items.reduce((s, i) => s + (i.product.price ?? 0) * i.qty, 0);
    return {
      items,
      wishlist,
      add,
      remove,
      setQty,
      clear,
      toggleWish,
      isWished,
      count,
      subtotal,
      mrpTotal,
      toast,
      dismissToast,
      cartDrawerOpen,
      openCartDrawer,
      closeCartDrawer,
    };
  }, [items, wishlist, toast, dismissToast, cartDrawerOpen, openCartDrawer, closeCartDrawer]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
