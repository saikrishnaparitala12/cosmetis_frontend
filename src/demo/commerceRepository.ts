import type { Address, CreateAddressPayload } from "@/lib/api/addresses";
import type { Banner } from "@/lib/api/banners";
import type { Category } from "@/lib/api/categories";
import type { Coupon, CouponValidateResult } from "@/lib/api/coupons";
import type { CreateOrderPayload, Order } from "@/lib/api/orders";
import type { Offer } from "@/lib/api/offers";
import type { Product } from "@/lib/api/products";
import type { Review } from "@/lib/api/reviews";
import type { SiteContent } from "@/lib/api/site-content";
import mockCategories from "../../public/mock/categories.json";
import mockOffers from "../../public/mock/offers.json";
import {
  addressesApi,
  bannersApi,
  categoriesApi,
  couponsApi,
  offersApi,
  ordersApi,
  productsApi,
  reviewsApi,
  siteContentApi,
} from "@/lib/api";
import {
  DEMO_CATEGORIES,
  DEMO_OFFERS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
} from "./catalog";
import { DEMO_BANNERS, DEMO_COUPONS, DEMO_SITE_CONFIG } from "./siteConfig";
import { DEMO_BLOG_POSTS, DEMO_FAQS, DEMO_STORES, TRENDING_SEARCHES } from "./content";
import { loadHomepageBanners, loadHomepageProducts } from "@/data/homepageData";

// Keep the legacy env flag from forcing demo mode. API responses are primary;
// local demo records are used by the repository only when API data is missing.
export const DATA_SOURCE = "api" as const;
export const isDemoMode = false;

const ADDRESS_KEY = "beauty_boutique_demo_addresses_v1";
const ORDER_KEY = "beauty_boutique_demo_orders_v1";
const REVIEW_KEY = "beauty_boutique_demo_reviews_v1";
const FALLBACK_PRODUCTS = [...DEMO_PRODUCTS, ...loadHomepageProducts()];
const knownCategorySlugs = new Set(
  DEMO_CATEGORIES.flatMap((category) => [category.slug, ...(category.sub_categories ?? []).map((child) => child.slug)]),
);
const FALLBACK_CATEGORIES: Category[] = [
  ...DEMO_CATEGORIES,
  ...mockCategories
    .filter((category) => !knownCategorySlugs.has(category.slug))
    .map((category, index) => ({ ...category, sort_order: index, is_active: true })),
];
const FALLBACK_BANNERS: Banner[] = [...DEMO_BANNERS, ...loadHomepageBanners()];
const FALLBACK_OFFERS: Offer[] = [
  ...DEMO_OFFERS,
  ...mockOffers.map((offer) => ({
    id: offer.id,
    label: offer.label,
    description: offer.detail,
    is_active: true,
  })),
];

function findFallbackCategory(slug: string) {
  return FALLBACK_CATEGORIES.find((category) => category.slug === slug) ??
    FALLBACK_CATEGORIES.flatMap((category) => category.sub_categories ?? []).find(
      (category) => category.slug === slug,
    );
}

function hasApiSession(token?: string): token is string {
  return Boolean(token && token !== "demo-session");
}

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

function apiUnavailable(error: unknown) {
  const status = (error as { response?: { status?: number } } | undefined)?.response?.status;
  return status == null || status === 404 || status >= 500;
}

async function readWithFallback<T>(
  request: () => Promise<T>,
  fallback: () => T | Promise<T>,
  hasData: (value: T) => boolean = (value) => value != null,
): Promise<T> {
  if (isDemoMode) return fallback();
  try {
    const value = await request();
    return hasData(value) ? value : fallback();
  } catch {
    return fallback();
  }
}

function demoCoupons(): Coupon[] {
  return DEMO_COUPONS.map((coupon) => ({
    id: coupon.id,
    code: coupon.code,
    description: coupon.description,
    discount_type: coupon.kind,
    discount_value: coupon.value,
    min_order: coupon.minimum,
    max_discount: coupon.cap,
    is_active: true,
  }));
}

function demoSiteContent(): SiteContent {
  return {
    organizationName: DEMO_SITE_CONFIG.brandName,
    supportEmail: DEMO_SITE_CONFIG.contactEmail,
    supportPhone: DEMO_SITE_CONFIG.contactPhone,
    support_hours: DEMO_SITE_CONFIG.supportHours,
    free_shipping_threshold: DEMO_SITE_CONFIG.freeShippingThreshold,
    standard_shipping_fee: DEMO_SITE_CONFIG.standardShippingFee,
    serviceable_pincodes: [...DEMO_SITE_CONFIG.pincodeAvailability],
    announcement_bar: [
      "Beauty Boutique · Find your everyday favourites",
      "Explore skincare, haircare, body care and more",
    ],
    faqs: DEMO_FAQS,
    blog_posts: DEMO_BLOG_POSTS.map((post) => ({
      ...post,
      published: true,
      published_at: post.date,
      read_minutes: post.readMinutes,
    })),
    stores: DEMO_STORES.map((store) => ({
      ...store,
      address: [store.area, store.landmark].filter(Boolean).join(" — "),
    })),
    trending_searches: TRENDING_SEARCHES,
    goodness_strip: [
      { icon: "natural", label: "Thoughtful picks" },
      { icon: "cruelty-free", label: "Everyday care" },
      { icon: "toxin-free", label: "Clear details" },
      { icon: "sustainable", label: "Simple routines" },
      { icon: "made-safe", label: "Demo collection" },
      { icon: "made-in-india", label: "Original artwork" },
    ],
  };
}

function mergeSiteContent(apiContent: SiteContent): SiteContent {
  const fallback = demoSiteContent();
  return {
    ...fallback,
    ...apiContent,
    faqs: apiContent.faqs?.length ? apiContent.faqs : fallback.faqs,
    blog_posts: apiContent.blog_posts?.length ? apiContent.blog_posts : fallback.blog_posts,
    stores: apiContent.stores?.length ? apiContent.stores : fallback.stores,
    trending_searches: apiContent.trending_searches?.length
      ? apiContent.trending_searches
      : fallback.trending_searches,
    announcement_bar: apiContent.announcement_bar?.length
      ? apiContent.announcement_bar
      : fallback.announcement_bar,
    goodness_strip: apiContent.goodness_strip?.length
      ? apiContent.goodness_strip
      : fallback.goodness_strip,
  };
}

function validateDemoCoupon(code: string, subtotal: number): CouponValidateResult {
  const coupon = DEMO_COUPONS.find((item) => item.code === code.trim().toUpperCase());
  if (!coupon) throw new Error("Enter a valid coupon code.");
  if (subtotal < coupon.minimum) {
    throw new Error(`Add ₹${(coupon.minimum - subtotal).toLocaleString("en-IN")} more to use this coupon.`);
  }
  const calculated = coupon.kind === "flat" ? coupon.value : Math.round((subtotal * coupon.value) / 100);
  const discount = Math.min(subtotal, calculated, coupon.cap);
  return {
    coupon: {
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.kind,
      discount_value: coupon.value,
      min_order: coupon.minimum,
      max_discount: coupon.cap,
      is_active: true,
    },
    discount,
  };
}

function makeDemoOrder(payload: CreateOrderPayload): Order {
  const subtotal = payload.items.reduce(
    (sum, item) => sum + (item.sale_price ?? item.price) * item.qty,
    0,
  );
  const shipping = subtotal >= DEMO_SITE_CONFIG.freeShippingThreshold
    ? 0
    : DEMO_SITE_CONFIG.standardShippingFee;
  const code = payload.coupon_code?.toUpperCase();
  const coupon = DEMO_COUPONS.find((item) => item.code === code);
  const calculated = coupon && subtotal >= coupon.minimum
    ? coupon.kind === "flat"
      ? coupon.value
      : Math.round((subtotal * coupon.value) / 100)
    : 0;
  const discount = coupon ? Math.min(subtotal, calculated, coupon.cap) : 0;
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
  return order;
}

export const commerceRepository = {
  getProducts: (): Promise<Product[]> =>
    readWithFallback(() => productsApi.getAll(), () => FALLBACK_PRODUCTS, (items) => items.length > 0),

  async getProduct(id: string): Promise<Product | undefined> {
    const result = await readWithFallback(
      () => productsApi.getById(id),
      () => FALLBACK_PRODUCTS.find((product) => product.id === id || product.external_id === id),
    );
    return result;
  },

  getProductsByCategory: (slug: string): Promise<Product[]> =>
    readWithFallback(
      () => productsApi.getByCategory(slug),
      () => {
        const category = findFallbackCategory(slug);
        if (!category && !FALLBACK_PRODUCTS.some((product) => product.category === slug)) return [];
        return category?.parent_id
          ? FALLBACK_PRODUCTS.filter((product) => product.subcategory_slug === slug)
          : FALLBACK_PRODUCTS.filter((product) => product.category === slug);
      },
      (items) => items.length > 0,
    ),

  getCategories: (): Promise<Category[]> =>
    readWithFallback(() => categoriesApi.getTree(), () => FALLBACK_CATEGORIES, (items) => items.length > 0),

  getCategory: (slug: string): Promise<Category | undefined> =>
    readWithFallback(() => categoriesApi.getBySlug(slug), () => findFallbackCategory(slug)),

  getCategoryTree: (): Promise<Category[]> =>
    readWithFallback(() => categoriesApi.getTree(), () => FALLBACK_CATEGORIES, (items) => items.length > 0),

  searchProducts(query: string): Promise<Product[]> {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return this.getProducts();
    return readWithFallback(
      () => productsApi.search(normalized),
      () => FALLBACK_PRODUCTS.filter((product) => {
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
        return fields.some((field) => field?.toLowerCase().includes(normalized));
      }),
      (items) => items.length > 0,
    );
  },

  getOffers: (): Promise<Offer[]> =>
    readWithFallback(() => offersApi.getAll(), () => FALLBACK_OFFERS, (items) => items.length > 0),

  getBanners: (): Promise<Banner[]> =>
    readWithFallback(
      () => bannersApi.getAll(),
      () => FALLBACK_BANNERS,
      (items) => items.length > 0,
    ),

  async getCoupons(): Promise<Coupon[]> {
    return readWithFallback(() => couponsApi.getActive(), demoCoupons, (items) => items.length > 0);
  },

  async getSiteContent(): Promise<SiteContent> {
    const fallback = demoSiteContent();
    const apiContent = await readWithFallback(() => siteContentApi.get(), () => fallback);
    return mergeSiteContent(apiContent);
  },

  async getRelatedProducts(productId: string): Promise<Product[]> {
    const current = await this.getProduct(productId);
    if (current?.category) {
      const categoryProducts = await this.getProductsByCategory(current.category);
      const related = categoryProducts.filter((product) => product.id !== current.id).slice(0, 8);
      if (related.length) return related;
    }
    const demoCurrent = FALLBACK_PRODUCTS.find((product) => product.id === productId || product.external_id === productId);
    if (!demoCurrent) return [];
    return FALLBACK_PRODUCTS.filter(
      (product) => product.id !== demoCurrent.id && product.category === demoCurrent.category,
    ).slice(0, 8);
  },

  async getFrequentlyBoughtWith(productId: string): Promise<Product[]> {
    const current = await this.getProduct(productId);
    if (!current) return [];
    const products = await this.getProducts();
    const sameSubcategory = products.filter(
      (product) => product.id !== current.id && product.subcategory_slug === current.subcategory_slug,
    );
    const sameCategory = products.filter(
      (product) =>
        product.id !== current.id &&
        product.category === current.category &&
        product.subcategory_slug !== current.subcategory_slug,
    );
    return (sameSubcategory.length ? sameSubcategory : sameCategory).slice(0, 3);
  },

  getProductReviews(productId: string): Promise<Review[]> {
    return readWithFallback(
      () => reviewsApi.getByProduct(productId),
      () => {
        const base = DEMO_REVIEWS.find((record) => record.product_id === productId)?.reviews ?? [];
        const submitted = readLocal<Review[]>(REVIEW_KEY, []).filter(
          (review) => review.product_id === productId,
        );
        return [...submitted, ...base];
      },
      (items) => items.length > 0,
    );
  },

  async createReview(
    payload: { product_id: string; rating: number; title?: string; body?: string },
    token?: string,
  ): Promise<Review> {
    if (!isDemoMode && hasApiSession(token)) {
      try {
        return await reviewsApi.create(payload, token);
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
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
    return review;
  },

  async validateCoupon(code: string, subtotal: number): Promise<CouponValidateResult> {
    if (isDemoMode) return validateDemoCoupon(code, subtotal);
    try {
      return await couponsApi.validate(code, subtotal);
    } catch (error) {
      if (!apiUnavailable(error)) throw error;
      return validateDemoCoupon(code, subtotal);
    }
  },

  async getAddresses(token?: string): Promise<Address[]> {
    const localAddresses = readLocal<Address[]>(ADDRESS_KEY, []);
    if (!hasApiSession(token)) return localAddresses;
    try {
      const apiAddresses = await addressesApi.getAll(token);
      const synced = [...apiAddresses];
      for (const address of localAddresses) {
        const exists = synced.some(
          (saved) => saved.phone === address.phone && saved.line1 === address.line1 && saved.pincode === address.pincode,
        );
        if (exists) continue;
        const payload: CreateAddressPayload = {
          name: address.name,
          phone: address.phone,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          is_default: address.is_default,
        };
        try {
          const saved = await addressesApi.create(payload, token);
          synced.push(saved);
        } catch {
          // Keep other saved addresses available if one local record cannot be migrated.
        }
      }
      return synced.length ? synced : localAddresses;
    } catch {
      return localAddresses;
    }
  },

  async saveAddress(address: CreateAddressPayload, token?: string): Promise<Address> {
    if (!isDemoMode && hasApiSession(token)) {
      try {
        return await addressesApi.create(address, token);
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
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
    return next;
  },

  async removeAddress(id: string, token?: string): Promise<void> {
    if (!isDemoMode && hasApiSession(token)) {
      try {
        await addressesApi.delete(id, token);
        return;
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
    }
    writeLocal(ADDRESS_KEY, readLocal<Address[]>(ADDRESS_KEY, []).filter((address) => address.id !== id));
  },

  async updateAddress(
    id: string,
    payload: Partial<CreateAddressPayload>,
    token?: string,
  ): Promise<Address> {
    if (!isDemoMode && hasApiSession(token)) {
      try {
        return await addressesApi.update(id, payload, token);
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
    }
    const current = readLocal<Address[]>(ADDRESS_KEY, []);
    const existing = current.find((address) => address.id === id);
    if (!existing) throw new Error("Address not found.");
    const updated = { ...existing, ...payload };
    const addresses = payload.is_default
      ? current.map((address) => (address.id === id ? updated : { ...address, is_default: false }))
      : current.map((address) => (address.id === id ? updated : address));
    writeLocal(ADDRESS_KEY, addresses);
    return updated;
  },

  getOrders(token?: string): Promise<Order[]> {
    if (!token) return Promise.resolve(readLocal<Order[]>(ORDER_KEY, []));
    return readWithFallback(
      () => ordersApi.getMyOrders(token),
      () => readLocal<Order[]>(ORDER_KEY, []),
      (items) => items.length > 0,
    );
  },

  async getOrder(id: string, token?: string): Promise<Order | undefined> {
    if (!isDemoMode && hasApiSession(token)) {
      try {
        return await ordersApi.getById(id, token);
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
    }
    return readLocal<Order[]>(ORDER_KEY, []).find((order) => order.id === id);
  },

  async createOrder(payload: CreateOrderPayload, token?: string): Promise<Order> {
    if (payload.address_id?.startsWith("demo-address-")) return makeDemoOrder(payload);
    if (!isDemoMode && hasApiSession(token)) {
      try {
        return await ordersApi.create(payload, token);
      } catch (error) {
        if (!apiUnavailable(error)) throw error;
      }
    }
    return makeDemoOrder(payload);
  },
};
