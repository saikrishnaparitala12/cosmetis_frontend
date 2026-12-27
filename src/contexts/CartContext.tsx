import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product, ProductVariant } from "@/lib/api/products";
import { cartApi, productsApi } from "@/lib/api";
import type { CartRecord } from "@/lib/api/cart";
import { isDemoMode } from "@/demo/commerceRepository";
import { useAuth } from "@/contexts/AuthContext";

export interface CartItem {
  product: Product;
  qty: number;
  variant?: ProductVariant;
  serverId?: string;
}

interface CartCtx {
  items: CartItem[];
  wishlist: string[];
  add: (p: Product, qty?: number, variant?: ProductVariant) => void;
  remove: (id: string, variantId?: string) => void;
  setQty: (id: string, qty: number, variantId?: string) => void;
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
const CART_KEY = "beauty_boutique_cart_v1";
const WISH_KEY = "beauty_boutique_wish_v1";

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toCartItem(record: CartRecord): CartItem | undefined {
  if (!record.product) return undefined;
  return {
    product: record.product,
    qty: record.qty,
    variant: record.variant ?? undefined,
    serverId: record.id,
  };
}

function sameVariant(item: CartItem, productId: string, variantId?: string) {
  return item.product.id === productId && item.variant?.id === variantId;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishServerIds, setWishServerIds] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<{ name: string; image: string } | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const dismissToast = useCallback(() => setToast(null), []);
  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);

  useEffect(() => {
    setItems(readLocal<CartItem[]>(CART_KEY, []));
    setWishlist(readLocal<string[]>(WISH_KEY, []));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded || !token || token === "demo-session" || isDemoMode) return;
    let active = true;
    const storedItems = readLocal<CartItem[]>(CART_KEY, []);
    const storedWishlist = readLocal<string[]>(WISH_KEY, []);

    void (async () => {
      let apiProducts: Product[] = [];
      if (storedItems.length || storedWishlist.length) {
        try {
          apiProducts = await productsApi.getAll();
        } catch {
          // Keep legacy local records if the catalogue is unavailable.
        }
      }
      const findApiProduct = (product: Product) =>
        apiProducts.find(
          (candidate) =>
            candidate.id === product.id ||
            candidate.external_id === product.id ||
            (product.external_id != null && candidate.external_id === product.external_id),
        );
      const syncLocalItem = async (item: CartItem): Promise<CartItem> => {
        const product = findApiProduct(item.product);
        if (!product) return item;
        try {
          const record = await cartApi.upsert(
            {
              product_id: product.id,
              qty: item.qty,
              variant_id: item.variant?.id,
              variant: item.variant,
            },
            token,
          );
          return { ...item, product, serverId: record.id };
        } catch {
          return { ...item, product };
        }
      };

      try {
        const records = await cartApi.get(token);
        if (!active) return;
        if (records.length) {
          const serverItems = records.map(toCartItem).filter((item): item is CartItem => Boolean(item));
          const localOnly = storedItems.filter((localItem) => {
            const product = findApiProduct(localItem.product);
            return !product || !serverItems.some(
              (serverItem) =>
                serverItem.product.id === product.id &&
                serverItem.variant?.id === localItem.variant?.id,
            );
          });
          const syncedLocal = await Promise.all(localOnly.map(syncLocalItem));
          if (active) setItems([...serverItems, ...syncedLocal]);
        } else if (storedItems.length) {
          const synced = await Promise.all(storedItems.map(syncLocalItem));
          if (active) setItems(synced);
        }
      } catch {
        // The browser cart remains available when the API is not reachable.
      }

      try {
        const records = await cartApi.getWishlist(token);
        if (!active) return;
        if (records.length) {
          const ids = Object.fromEntries(records.map((record) => [record.product_id, record.id]));
          const productIds = records.map((record) => record.product_id);
          for (const legacyId of storedWishlist) {
            const product = apiProducts.find(
              (candidate) => candidate.id === legacyId || candidate.external_id === legacyId,
            );
            if (!product || productIds.includes(product.id)) continue;
            try {
              const record = await cartApi.addWish(product.id, token);
              ids[product.id] = record.id;
              productIds.push(product.id);
            } catch {
              // Keep local-only wishlist records if they cannot be saved to the API.
              productIds.push(product.id);
            }
          }
          if (active) {
            setWishlist([...productIds, ...storedWishlist.filter(
              (legacyId) => !apiProducts.some((product) => product.id === legacyId || product.external_id === legacyId),
            )]);
            setWishServerIds(ids);
          }
        } else if (storedWishlist.length) {
          const ids: Record<string, string> = {};
          const syncedWishlist: string[] = [];
          for (const productId of storedWishlist) {
            const product = apiProducts.find(
              (candidate) => candidate.id === productId || candidate.external_id === productId,
            );
            if (!product) {
              syncedWishlist.push(productId);
              continue;
            }
            try {
              const record = await cartApi.addWish(product.id, token);
              ids[product.id] = record.id;
              syncedWishlist.push(product.id);
            } catch {
              // Keep wishlist items locally if an item is not in the API catalogue.
              syncedWishlist.push(product.id);
            }
          }
          if (active) {
            setWishlist(syncedWishlist);
            setWishServerIds(ids);
          }
        }
      } catch {
        // Keep the browser wishlist as a fallback.
      }
    })();

    return () => {
      active = false;
    };
  }, [token, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    }
  }, [items, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      window.localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    }
  }, [wishlist, loaded]);

  const value = useMemo<CartCtx>(() => {
    const add = (product: Product, qty = 1, variant?: ProductVariant) => {
      const found = items.find((item) => sameVariant(item, product.id, variant?.id));
      const nextQty = (found?.qty ?? 0) + qty;
      setItems((previous) => {
        if (found) {
          return previous.map((item) =>
            sameVariant(item, product.id, variant?.id) ? { ...item, qty: nextQty } : item,
          );
        }
        return [...previous, { product, qty, variant }];
      });
      if (token && token !== "demo-session" && !isDemoMode) {
        void cartApi
          .upsert(
            { product_id: product.id, qty: nextQty, variant_id: variant?.id, variant },
            token,
          )
          .then((record) => {
            setItems((previous) =>
              previous.map((item) =>
                sameVariant(item, product.id, variant?.id) ? { ...item, serverId: record.id } : item,
              ),
            );
          })
          .catch(() => undefined);
      }
      setToast({ name: product.name, image: product.images?.[0] ?? "" });
      setTimeout(() => setToast(null), 3000);
      setCartDrawerOpen(true);
    };

    const remove = (productId: string, variantId?: string) => {
      const removed = items.filter(
        (item) => item.product.id === productId && (!variantId || item.variant?.id === variantId),
      );
      setItems((previous) =>
        previous.filter(
          (item) => item.product.id !== productId || (variantId && item.variant?.id !== variantId),
        ),
      );
      if (token && token !== "demo-session" && !isDemoMode) {
        for (const item of removed) {
          if (item.serverId) void cartApi.remove(item.serverId, token).catch(() => undefined);
        }
      }
    };

    const setQty = (productId: string, qty: number, variantId?: string) => {
      const item = items.find((entry) => sameVariant(entry, productId, variantId));
      if (qty <= 0) {
        remove(productId, variantId);
        return;
      }
      setItems((previous) =>
        previous.map((entry) =>
          sameVariant(entry, productId, variantId) ? { ...entry, qty } : entry,
        ),
      );
      if (token && token !== "demo-session" && !isDemoMode && item) {
        const save = item.serverId
          ? cartApi.update(item.serverId, qty, token)
          : cartApi.upsert(
              { product_id: productId, qty, variant_id: item.variant?.id, variant: item.variant },
              token,
            );
        void save
          .then((record) => {
            setItems((previous) =>
              previous.map((entry) =>
                sameVariant(entry, productId, variantId) ? { ...entry, serverId: record.id } : entry,
              ),
            );
          })
          .catch(() => undefined);
      }
    };

    const clear = () => {
      setItems([]);
      if (token && token !== "demo-session" && !isDemoMode) void cartApi.clear(token).catch(() => undefined);
    };

    const toggleWish = (productId: string) => {
      const isPresent = wishlist.includes(productId);
      setWishlist((previous) =>
        isPresent ? previous.filter((item) => item !== productId) : [...previous, productId],
      );
      if (!token || token === "demo-session" || isDemoMode) return;
      const serverId = wishServerIds[productId];
      if (isPresent) {
        if (serverId) void cartApi.removeWish(serverId, token).catch(() => undefined);
        setWishServerIds((previous) => {
          const next = { ...previous };
          delete next[productId];
          return next;
        });
      } else {
        void cartApi
          .addWish(productId, token)
          .then((record) => setWishServerIds((previous) => ({ ...previous, [productId]: record.id })))
          .catch(() => undefined);
      }
    };

    const isWished = (productId: string) => wishlist.includes(productId);
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = items.reduce(
      (sum, item) =>
        sum +
        (item.variant?.sale_price ??
          item.product.sale_price ??
          item.variant?.price ??
          item.product.price ??
          0) *
          item.qty,
      0,
    );
    const mrpTotal = items.reduce(
      (sum, item) => sum + (item.variant?.price ?? item.product.price ?? 0) * item.qty,
      0,
    );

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
  }, [
    items,
    wishlist,
    wishServerIds,
    toast,
    dismissToast,
    cartDrawerOpen,
    openCartDrawer,
    closeCartDrawer,
    token,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const context = useContext(Ctx);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
