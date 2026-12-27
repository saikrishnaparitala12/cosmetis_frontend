import type { Address, CreateAddressPayload } from "@/lib/api/addresses";
import type { Banner } from "@/lib/api/banners";
import type { Category } from "@/lib/api/categories";
import type { CouponValidateResult } from "@/lib/api/coupons";
import type { CreateOrderPayload, Order } from "@/lib/api/orders";
import type { Offer } from "@/lib/api/offers";
import type { Product } from "@/lib/api/products";
import type { Review } from "@/lib/api/reviews";
import {
  addressesApi,
  bannersApi,
  categoriesApi,
  couponsApi,
  offersApi,
  ordersApi,
  productsApi,
  reviewsApi,
} from "@/lib/api";
import {
  DEMO_CATEGORIES,
  DEMO_OFFERS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
  findDemoCategory,
  findDemoProductsByCategory,
} from "./catalog";
import { DEMO_BANNERS } from "./siteConfig";
import { DEMO_COUPONS, DEMO_SITE_CONFIG } from "./siteConfig";

export const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE === "api" ? "api" : "mock";
export const isDemoMode = DATA_SOURCE === "mock";

const ADDRESS_KEY = "beauty_boutique_demo_addresses_v1";
const ORDER_KEY = "beauty_boutique_demo_orders_v1";
const REVIEW_KEY = "beauty_boutique_demo_reviews_v1";

function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
}

export const commerceRepository = {
  getProducts(): Promise<Product[]> {
    return isDemoMode ? Promise.resolve(DEMO_PRODUCTS) : productsApi.getAll();
  },
  getProduct(id: string): Promise<Product | undefined> {
    return isDemoMode
      ? Promise.resolve(DEMO_PRODUCTS.find((product) => product.id === id))
      : productsApi.getById(id);
  },
  getProductsByCategory(slug: string): Promise<Product[]> {
    return isDemoMode
      ? Promise.resolve(findDemoProductsByCategory(slug))
      : productsApi.getByCategory(slug);
  },
  getCategories(): Promise<Category[]> {
    return isDemoMode ? Promise.resolve(DEMO_CATEGORIES) : categoriesApi.getAll();
  },
  getCategory(slug: string): Promise<Category | undefined> {
    return isDemoMode ? Promise.resolve(findDemoCategory(slug)) : categoriesApi.getBySlug(slug);
  },
  getCategoryTree(): Promise<Category[]> {
    return isDemoMode ? Promise.resolve(DEMO_CATEGORIES) : categoriesApi.getTree();
  },
  searchProducts(query: string): Promise<Product[]> {
    if (!query.trim()) return isDemoMode ? Promise.resolve(DEMO_PRODUCTS) : productsApi.getAll();
    if (!isDemoMode) return productsApi.search(query);
    const needle = query.trim().toLowerCase();
    return Promise.resolve(
      DEMO_PRODUCTS.filter((product) => {
        const fields = [
          product.name,
          product.brand,
          product.category,
          product.subcategory,
          product.subcategory_slug,
          product.description,
          ...(product.tags ?? []),
          ...(product.ingredients ?? []),
          ...(product.benefits ?? []),
          ...(product.colors ?? []),
        ];
        return fields.some((field) => field?.toLowerCase().includes(needle));
      }),
    );
  },
  getOffers(): Promise<Offer[]> {
    return isDemoMode ? Promise.resolve(DEMO_OFFERS) : offersApi.getAll();
  },
  getBanners(): Promise<Banner[]> {
    if (!isDemoMode) return bannersApi.getAll();
    return Promise.resolve(
      DEMO_BANNERS.map((banner) => ({
        id: banner.id,
        title: banner.title,
        subtitle: banner.subtitle,
        image: banner.image,
        mobile_image: banner.mobile_image,
        cta: banner.cta,
        href: banner.href,
      })),
    );
  },
  getRelatedProducts(productId: string): Promise<Product[]> {
    if (!isDemoMode) return productsApi.getAll();
    const current = DEMO_PRODUCTS.find((product) => product.id === productId);
    if (!current) return Promise.resolve([]);
    const sameCategory = DEMO_PRODUCTS.filter(
      (product) => product.id !== productId && product.category === current.category,
    );
    return Promise.resolve(
      sameCategory.length ? sameCategory.slice(0, 8) : DEMO_PRODUCTS.slice(0, 8),
    );
  },
  getFrequentlyBoughtWith(productId: string): Promise<Product[]> {
    if (!isDemoMode) return Promise.resolve([]);
    const current = DEMO_PRODUCTS.find((product) => product.id === productId);
    if (!current) return Promise.resolve([]);
    const sameSub = DEMO_PRODUCTS.filter(
      (product) =>
        product.id !== productId && product.subcategory_slug === current.subcategory_slug,
    );
    const others = DEMO_PRODUCTS.filter(
      (product) =>
        product.id !== productId &&
        product.category === current.category &&
        product.subcategory_slug !== current.subcategory_slug,
    );
    return Promise.resolve([...(sameSub.length ? sameSub : others).slice(0, 3)]);
  },
  getProductReviews(productId: string): Promise<Review[]> {
    if (!isDemoMode) return reviewsApi.getByProduct(productId);
    const base = DEMO_REVIEWS.find((record) => record.product_id === productId)?.reviews ?? [];
    const submitted = readLocal<Review[]>(REVIEW_KEY, []).filter(
      (review) => review.product_id === productId,
    );
    return Promise.resolve([...submitted, ...base]);
  },
  createReview(
    payload: { product_id: string; rating: number; title?: string; body?: string },
    token?: string,
  ): Promise<Review> {
    if (!isDemoMode) {
      if (!token) return Promise.reject(new Error("Sign in to write a review."));
      return reviewsApi.create(payload, token);
    }
    const review: Review = {
      id: `demo-review-${Date.now()}`,
      product_id: payload.product_id,
      reviewer_name: "Beauty Boutique Shopper",
      rating: payload.rating,
      title: payload.title,
      body: payload.body,
      is_approved: true,
      created_at: new Date().toISOString(),
    };
    writeLocal(REVIEW_KEY, [...readLocal<Review[]>(REVIEW_KEY, []), review]);
    return Promise.resolve(review);
  },
  validateCoupon(code: string, subtotal: number): Promise<CouponValidateResult> {
    if (!isDemoMode) return couponsApi.validate(code, subtotal);
    const coupon = DEMO_COUPONS.find((item) => item.code === code.trim().toUpperCase());
    if (!coupon) return Promise.reject(new Error("Enter a valid demo coupon code."));
    if (subtotal < coupon.minimum) {
      return Promise.reject(
        new Error(
          `Add ₹${(coupon.minimum - subtotal).toLocaleString("en-IN")} more to use this coupon.`,
        ),
      );
    }
    const discount =
      coupon.kind === "flat"
        ? coupon.value
        : Math.min(Math.round((subtotal * coupon.value) / 100), coupon.cap);
    return Promise.resolve({
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.kind,
        discount_value: coupon.value,
        min_order: coupon.minimum,
        is_active: true,
      },
      discount,
    });
  },
  getAddresses(token?: string): Promise<Address[]> {
    if (!isDemoMode) return token ? addressesApi.getAll(token) : Promise.resolve([]);
    return Promise.resolve(readLocal<Address[]>(ADDRESS_KEY, []));
  },
  saveAddress(address: CreateAddressPayload, token?: string): Promise<Address> {
    if (!isDemoMode) {
      if (!token) return Promise.reject(new Error("Sign in to save an address."));
      return addressesApi.create(address, token);
    }
    const current = readLocal<Address[]>(ADDRESS_KEY, []);
    const next: Address = {
      ...address,
      id: `demo-address-${Date.now()}`,
      user_id: "demo-user",
      is_default: address.is_default || current.length === 0,
    };
    const addresses = next.is_default
      ? current.map((item) => ({ ...item, is_default: false }))
      : current;
    writeLocal(ADDRESS_KEY, [...addresses, next]);
    return Promise.resolve(next);
  },
  removeAddress(id: string, token?: string): Promise<void> {
    if (!isDemoMode) {
      if (!token) return Promise.reject(new Error("Sign in to remove an address."));
      return addressesApi.delete(id, token);
    }
    writeLocal(
      ADDRESS_KEY,
      readLocal<Address[]>(ADDRESS_KEY, []).filter((address) => address.id !== id),
    );
    return Promise.resolve();
  },
  updateAddress(
    id: string,
    payload: Partial<CreateAddressPayload>,
    token?: string,
  ): Promise<Address> {
    if (!isDemoMode) {
      if (!token) return Promise.reject(new Error("Sign in to update an address."));
      return addressesApi.update(id, payload, token);
    }
    const current = readLocal<Address[]>(ADDRESS_KEY, []);
    const existing = current.find((address) => address.id === id);
    if (!existing) return Promise.reject(new Error("Address not found in this demo."));
    const updated = { ...existing, ...payload };
    const addresses = payload.is_default
      ? current.map((address) => (address.id === id ? updated : { ...address, is_default: false }))
      : current.map((address) => (address.id === id ? updated : address));
    writeLocal(ADDRESS_KEY, addresses);
    return Promise.resolve(updated);
  },
  getOrders(token?: string): Promise<Order[]> {
    if (!isDemoMode) return token ? ordersApi.getMyOrders(token) : Promise.resolve([]);
    return Promise.resolve(readLocal<Order[]>(ORDER_KEY, []));
  },
  getOrder(id: string, token?: string): Promise<Order | undefined> {
    if (!isDemoMode) {
      if (!token) return Promise.resolve(undefined);
      return ordersApi.getById(id, token);
    }
    return Promise.resolve(readLocal<Order[]>(ORDER_KEY, []).find((order) => order.id === id));
  },
  createOrder(payload: CreateOrderPayload, token?: string): Promise<Order> {
    if (!isDemoMode) {
      if (!token) return Promise.reject(new Error("Sign in to place an order."));
      return ordersApi.create(payload, token);
    }
    const subtotal = payload.items.reduce(
      (sum, item) => sum + (item.sale_price ?? item.price) * item.qty,
      0,
    );
    const shipping =
      subtotal >= DEMO_SITE_CONFIG.freeShippingThreshold ? 0 : DEMO_SITE_CONFIG.standardShippingFee;
    const code = payload.coupon_code?.toUpperCase();
    const coupon = DEMO_COUPONS.find((item) => item.code === code);
    const discount =
      coupon && subtotal >= coupon.minimum
        ? coupon.kind === "flat"
          ? coupon.value
          : Math.min(Math.round((subtotal * coupon.value) / 100), coupon.cap)
        : 0;
    const order: Order = {
      id: `BB-${Date.now().toString(36).toUpperCase()}`,
      user_id: "demo-user",
      status: "confirmed",
      items: payload.items,
      subtotal,
      shipping,
      discount,
      total: Math.max(0, subtotal + shipping - discount),
      coupon_code: coupon?.code,
      address_id: payload.address_id,
      payment_status: "pending",
      payment_method: payload.payment_method ?? "cod",
      created_at: new Date().toISOString(),
      notes: "Demo order — no payment was collected.",
    };
    writeLocal(ORDER_KEY, [order, ...readLocal<Order[]>(ORDER_KEY, [])]);
    return Promise.resolve(order);
  },
};
