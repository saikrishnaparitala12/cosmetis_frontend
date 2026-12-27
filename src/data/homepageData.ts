import type { Banner, Product } from "@/lib/api";
import mockProducts from "../../public/mock/products.json";
import mockBanners from "../../public/mock/banners.json";

export interface HomeCategoryTab {
  id: string;
  label: string;
  route: string;
  group:
    | "sale"
    | "makeup"
    | "skin"
    | "baby"
    | "hair"
    | "body"
    | "new"
    | "rice"
    | "fragrance"
    | "lip-balm"
    | "lipstick";
}

export const HOME_CATEGORY_TABS: HomeCategoryTab[] = [
  { id: "sale", label: "Bestseller", route: "/offers", group: "sale" },
  { id: "lip-balm", label: "Lip Balm", route: "/category/lip-balm", group: "lip-balm" },
  { id: "face", label: "Face", route: "/category/skin", group: "skin" },
  { id: "baby", label: "Baby", route: "/category/mom-baby", group: "baby" },
  { id: "hair", label: "Hair", route: "/category/hair", group: "hair" },
  { id: "body", label: "Body", route: "/category/bath-body", group: "body" },
  { id: "lipstick", label: "Lipstick", route: "/category/lipstick", group: "lipstick" },
  { id: "new-launch", label: "New Launch", route: "/all-products", group: "new" },
  { id: "rice", label: "Rice", route: "/search?q=rice", group: "rice" },
  { id: "perfume", label: "Perfume", route: "/category/fragrance", group: "fragrance" },
];

export const HOME_NAV_CATEGORIES = [
  {
    id: "face",
    label: "Face",
    route: "/category/skin",
    children: [
      "Face Wash",
      "Sunscreen",
      "Face Serum",
      "Face Cream",
      "Moisturizer",
      "Face Mask",
      "Face Scrub",
    ],
  },
  {
    id: "hair",
    label: "Hair",
    route: "/category/hair",
    children: ["Shampoo", "Hair Oil", "Conditioner", "Hair Serum", "Hair Mask"],
  },
  {
    id: "makeup",
    label: "Makeup",
    route: "/category/makeup",
    children: ["Lipsticks", "Kajal", "Foundation", "Compact", "Lip Balm"],
  },
  {
    id: "baby",
    label: "Baby",
    route: "/category/mom-baby",
    children: ["Baby Shampoo", "Baby Body Lotion", "Baby Wash", "Baby Oil"],
  },
  { id: "body", label: "Body", route: "/category/bath-body", children: [] },
  { id: "all", label: "All Products", route: "/all-products", children: [] },
  { id: "blog", label: "Blog", route: "/blog", children: [] },
  { id: "goodness", label: "Plant Goodness", route: "/plant-goodness", children: [] },
  { id: "stores", label: "Store Locator", route: "/store-locator", children: [] },
] as const;

export const HOME_SUBCATEGORY_ROUTES: Record<string, string> = {
  "Face Wash": "/category/face-wash",
  Sunscreen: "/category/sunscreen",
  "Face Serum": "/category/face-serum",
  "Face Cream": "/category/face-cream",
  Moisturizer: "/category/face-moisturizer",
  "Face Mask": "/category/face-mask",
  "Face Scrub": "/category/face-scrub",
  Shampoo: "/category/shampoo",
  "Hair Oil": "/category/hair-oil",
  Conditioner: "/category/conditioner",
  "Hair Serum": "/category/hair-serum",
  "Hair Mask": "/category/hair-mask",
  Lipsticks: "/category/lipstick",
  Kajal: "/category/kajal",
  Foundation: "/category/foundation",
  Compact: "/category/compact",
  "Lip Balm": "/category/lip-balm",
  "Baby Shampoo": "/category/baby-shampoo",
  "Baby Body Lotion": "/category/baby-lotion",
  "Baby Wash": "/category/baby-wash",
  "Baby Oil": "/category/baby-oil",
};

export const HOME_ANNOUNCEMENTS = [
  "Beauty Boutique · Find your everyday favourites",
  "Explore skincare, haircare, body care and more",
];

interface MockProduct {
  id: string;
  name: string;
  brand?: string;
  category?: string;
  price: number;
  mrp?: number;
  rating?: number;
  reviews?: number;
  image?: string;
  images?: string[];
  description?: string;
  tag?: string;
}

interface MockBanner {
  id: string;
  image: string;
  href?: string;
}

const PRODUCT_ARTWORK: Record<string, string> = {
  makeup: "/mock/images/makeup.svg",
  skin: "/mock/images/skincare.svg",
  hair: "/mock/images/haircare.svg",
  fragrance: "/mock/images/fragrance.svg",
  "mom-baby": "/mock/images/babycare.svg",
  men: "/mock/images/bodycare.svg",
};

const BANNER_ARTWORK = [
  "/mock/images/hero-everyday.svg",
  "/mock/images/hero-routine.svg",
  "/mock/images/hero-favourites.svg",
];

export function loadHomepageProducts(): Product[] {
  const records = mockProducts as MockProduct[];
  return records.map((record) => ({
    id: record.id,
    name: record.name,
    brand: record.brand,
    category: record.category,
    price: record.mrp ?? record.price,
    sale_price: record.price,
    rating: record.rating,
    reviews_count: record.reviews,
    images: [PRODUCT_ARTWORK[record.category?.toLowerCase() ?? ""] ?? "/mock/images/bodycare.svg"],
    description: record.description,
    featured: record.tag === "Bestseller" || record.tag === "New",
    tag: record.tag,
    stock: undefined,
  }));
}

export function loadHomepageBanners(): Banner[] {
  const records = mockBanners as MockBanner[];
  const titles = [
    "Beauty for every day",
    "Find a routine that feels like yours",
    "Make room for a new favourite",
  ];

  return records.map((record, index) => ({
    id: record.id,
    title: titles[index % titles.length],
    subtitle: "Explore the Beauty Boutique collection",
    image: BANNER_ARTWORK[index % BANNER_ARTWORK.length],
    cta: "Explore",
    href: record.href,
  }));
}

export function productsForHomeCategory(
  products: Product[],
  group: HomeCategoryTab["group"],
): Product[] {
  const categoryMatches: Record<Exclude<HomeCategoryTab["group"], "sale" | "new">, string[]> = {
    makeup: ["makeup"],
    skin: ["skin"],
    baby: ["mom-baby"],
    hair: ["hair"],
    body: ["bath-body", "fragrance"],
    rice: ["skin"],
    fragrance: ["fragrance"],
    "lip-balm": ["makeup"],
    lipstick: ["makeup"],
  };

  if (group === "sale") {
    return products.filter((product) => (product.sale_price ?? 0) < (product.price ?? 0));
  }
  if (group === "new") {
    return products.filter((product) => product.is_new || product.tag === "New");
  }
  if (group === "lip-balm" || group === "lipstick") {
    return products.filter((product) => product.subcategory_slug === group);
  }
  if (group === "rice") {
    return products.filter((product) =>
      product.ingredients?.some((ingredient) => ingredient.toLowerCase().includes("rice")),
    );
  }
  const categories = categoryMatches[group];
  return products.filter((product) => categories.includes((product.category ?? "").toLowerCase()));
}
