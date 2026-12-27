import type { Category } from "@/lib/api/categories";
import type { Product } from "@/lib/api/products";
import type { Offer } from "@/lib/api/offers";

type SubcategorySeed = { name: string; slug: string; kind: string };
type CategorySeed = { id: string; slug: string; name: string; children: SubcategorySeed[] };

const CATEGORY_SEEDS: CategorySeed[] = [
  {
    id: "skin",
    slug: "skin",
    name: "Face",
    children: [
      { name: "Face Wash", slug: "face-wash", kind: "cleanser" },
      { name: "Sunscreen", slug: "sunscreen", kind: "sunscreen" },
      { name: "Face Serum", slug: "face-serum", kind: "serum" },
      { name: "Face Cream", slug: "face-cream", kind: "cream" },
      { name: "Face Moisturizer", slug: "face-moisturizer", kind: "moisturizer" },
      { name: "Face Mask", slug: "face-mask", kind: "mask" },
      { name: "Face Scrub", slug: "face-scrub", kind: "scrub" },
      { name: "Face Toner", slug: "face-toner", kind: "toner" },
      { name: "Under Eye Care", slug: "under-eye-care", kind: "eye cream" },
      { name: "Facial Kit", slug: "facial-kit", kind: "facial kit" },
    ],
  },
  {
    id: "hair",
    slug: "hair",
    name: "Hair",
    children: [
      { name: "Shampoo", slug: "shampoo", kind: "shampoo" },
      { name: "Hair Oil", slug: "hair-oil", kind: "hair oil" },
      { name: "Conditioner", slug: "conditioner", kind: "conditioner" },
      { name: "Hair Serum", slug: "hair-serum", kind: "hair serum" },
      { name: "Hair Mask", slug: "hair-mask", kind: "hair mask" },
      { name: "Hair Growth", slug: "hair-growth", kind: "hair tonic" },
      { name: "Anti-Dandruff", slug: "anti-dandruff", kind: "scalp care" },
      { name: "Hair Fall Control", slug: "hair-fall-control", kind: "hair care" },
    ],
  },
  {
    id: "makeup",
    slug: "makeup",
    name: "Makeup",
    children: [
      { name: "Lipstick", slug: "lipstick", kind: "lipstick" },
      { name: "Lip Balm", slug: "lip-balm", kind: "lip balm" },
      { name: "Kajal", slug: "kajal", kind: "kajal" },
      { name: "Foundation", slug: "foundation", kind: "foundation" },
      { name: "Compact", slug: "compact", kind: "compact" },
      { name: "Concealer", slug: "concealer", kind: "concealer" },
      { name: "Blush", slug: "blush", kind: "blush" },
      { name: "Primer", slug: "primer", kind: "primer" },
    ],
  },
  {
    id: "mom-baby",
    slug: "mom-baby",
    name: "Baby",
    children: [
      { name: "Baby Shampoo", slug: "baby-shampoo", kind: "baby shampoo" },
      { name: "Baby Wash", slug: "baby-wash", kind: "baby wash" },
      { name: "Baby Lotion", slug: "baby-lotion", kind: "baby lotion" },
      { name: "Baby Oil", slug: "baby-oil", kind: "baby oil" },
      { name: "Baby Cream", slug: "baby-cream", kind: "baby cream" },
      { name: "Baby Soap", slug: "baby-soap", kind: "baby soap" },
      { name: "Baby Care Kits", slug: "baby-care-kits", kind: "care kit" },
    ],
  },
  {
    id: "bath-body",
    slug: "bath-body",
    name: "Body",
    children: [
      { name: "Body Wash", slug: "body-wash", kind: "body wash" },
      { name: "Body Lotion", slug: "body-lotion", kind: "body lotion" },
      { name: "Body Scrub", slug: "body-scrub", kind: "body scrub" },
      { name: "Body Gel", slug: "body-gel", kind: "body gel" },
      { name: "Soap", slug: "soap", kind: "soap" },
      { name: "Body Butter", slug: "body-butter", kind: "body butter" },
      { name: "Fragrance", slug: "body-fragrance", kind: "fragrance" },
    ],
  },
  {
    id: "fragrance",
    slug: "fragrance",
    name: "Fragrance",
    children: [
      { name: "Perfume", slug: "perfume", kind: "eau de parfum" },
      { name: "Body Mist", slug: "body-mist", kind: "body mist" },
      { name: "Roll On", slug: "roll-on", kind: "roll on" },
    ],
  },
];

export const DEMO_CATEGORIES: Category[] = CATEGORY_SEEDS.map((category, index) => ({
  id: category.id,
  slug: category.slug,
  name: category.name,
  sort_order: index,
  is_active: true,
  image: `/mock/images/${category.id === "skin" ? "skincare" : category.id === "hair" ? "haircare" : category.id === "makeup" ? "makeup" : category.id === "mom-baby" ? "babycare" : category.id === "fragrance" ? "fragrance" : "bodycare"}.svg`,
  sub_categories: category.children.map((child, childIndex) => ({
    id: `${category.id}-${child.slug}`,
    slug: child.slug,
    name: child.name,
    parent_id: category.id,
    sort_order: childIndex,
    is_active: true,
  })),
}));

const PALETTES = [
  ["#E6F1F2", "#A7CFCD", "#355A5B"],
  ["#F8E9E4", "#D8898D", "#56363C"],
  ["#EEEADB", "#C9B875", "#514B35"],
  ["#EAE8F0", "#ACA1C6", "#433C53"],
  ["#EAF0E5", "#9AB58A", "#3F553C"],
  ["#EDE7E0", "#C59A75", "#554235"],
  ["#F1E6EC", "#C78BA2", "#563B47"],
  ["#E5ECF3", "#8AABC8", "#334A60"],
  ["#EFE8DE", "#B89565", "#514431"],
  ["#E7EFEF", "#84B4AC", "#344F4D"],
  ["#F3E9E2", "#D39B79", "#5B4035"],
  ["#E9EDE4", "#A2AF83", "#414B35"],
];

function escapeXml(value: string) {
  return value.replace(
    /[<>&"']/g,
    (character) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[character] ??
      character,
  );
}

function productArtwork(seed: number, category: string, title: string, side: number) {
  const [background, accent, ink] = PALETTES[(seed + side * 3) % PALETTES.length];
  const face = category === "skin" || category === "mom-baby";
  const makeup = category === "makeup";
  const fragrance = category === "fragrance";
  const body = category === "bath-body";
  const baseWidth = makeup ? 106 : 132;
  const bottleX = 145 + ((seed + side) % 3) * 10;
  const label = escapeXml(title.split(" ").slice(0, 3).join(" ").toUpperCase());
  const bottle = makeup
    ? `<rect x="${bottleX + 4}" y="228" width="${baseWidth - 10}" height="226" rx="10" fill="${ink}"/><path d="M${bottleX + 24} 228v-55l29-34 26 34v55" fill="${accent}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${bottleX + 24} 362h75" stroke="${background}" stroke-width="4"/>`
    : `<rect x="${bottleX}" y="205" width="${baseWidth}" height="251" rx="${body ? 30 : 24}" fill="#ffffff" fill-opacity=".83" stroke="${ink}" stroke-opacity=".75" stroke-width="5"/><rect x="${bottleX + 18}" y="${158 - (seed % 2) * 14}" width="${baseWidth - 36}" height="52" rx="8" fill="${fragrance ? ink : accent}" stroke="${ink}" stroke-width="4"/><path d="M${bottleX + 25} 200v-25h${baseWidth - 50}v25" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
  const decoration = face
    ? `<path d="M63 415c23-30 47-36 70-17M57 430c24-20 44-26 65-22" stroke="${ink}" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><path d="M337 155c31-34 61-27 69 4-28 16-50 13-69-4Zm-5-5c-3-31 15-49 39-48 6 27-8 45-39 48Z" fill="${accent}" fill-opacity=".75" stroke="${ink}" stroke-opacity=".45" stroke-width="3"/>`
    : `<circle cx="363" cy="150" r="46" fill="#ffffff" fill-opacity=".42"/><path d="M60 418c20-24 43-30 69-18" stroke="${ink}" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 520" fill="none"><rect width="430" height="520" rx="14" fill="${background}"/><circle cx="${73 + (seed % 4) * 8}" cy="${111 + (side % 2) * 20}" r="57" fill="#ffffff" fill-opacity=".46"/>${decoration}<ellipse cx="215" cy="463" rx="136" ry="20" fill="${ink}" fill-opacity=".12"/>${bottle}<rect x="${bottleX + 12}" y="295" width="${baseWidth - 24}" height="92" rx="4" fill="${background}" fill-opacity=".9"/><text x="${bottleX + baseWidth / 2}" y="329" text-anchor="middle" fill="${ink}" font-family="Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1">BEAUTY BOUTIQUE</text><text x="${bottleX + baseWidth / 2}" y="351" text-anchor="middle" fill="${ink}" font-family="Arial,sans-serif" font-size="11" font-weight="700">${label}</text><path d="M${bottleX + 28} 368h${baseWidth - 56}" stroke="${accent}" stroke-width="4" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const INGREDIENTS = [
  "Rice Water",
  "Vitamin C",
  "Aloe Vera",
  "Rosemary",
  "Coconut Milk",
  "Oat & Ceramide",
  "Green Tea",
  "Hyaluronic Acid",
  "Rose Petal",
  "Shea Butter",
  "Tea Tree",
  "Ubtan Herb",
];
const BENEFITS = [
  "Daily Glow",
  "Soft Touch",
  "Fresh Start",
  "Calm Care",
  "Dewy Finish",
  "Gentle Balance",
  "Everyday Nourish",
  "Lightweight Comfort",
];
const SIZES = ["50 ml", "100 ml", "150 ml", "200 ml", "250 ml", "400 ml"];
const COLORS = ["Rose Nude", "Soft Coral", "Berry Bloom", "Warm Sand", "Clear", "Fresh Mint"];

const generatedProducts: Product[] = [];
let productNumber = 0;
for (const category of CATEGORY_SEEDS) {
  for (const subcategory of category.children) {
    for (let variation = 0; variation < 4; variation += 1) {
      const seed = productNumber + 1;
      const ingredient = INGREDIENTS[(seed * 3 + variation) % INGREDIENTS.length];
      const benefit = BENEFITS[(seed + variation * 2) % BENEFITS.length];
      const name =
        category.slug === "fragrance"
          ? `${["Citrus", "Soft Rose", "Warm Amber", "Garden Bloom"][variation]} ${subcategory.kind.replace(/^./, (character) => character.toUpperCase())}`
          : `${ingredient} ${benefit} ${subcategory.name}`;
      const price = 249 + ((seed * 79) % 950);
      const salePrice = Math.max(129, Math.round(price * (0.68 + (variation % 3) * 0.06)));
      const size = SIZES[(seed + variation) % SIZES.length];
      const color =
        category.slug === "makeup" ? COLORS[(seed + variation) % COLORS.length] : undefined;
      const tag =
        seed % 11 === 0
          ? "New"
          : seed % 5 === 0
            ? "Bestseller"
            : seed % 3 === 0
              ? "B1G1"
              : undefined;
      const shortTitle = `${ingredient} ${subcategory.name}`;
      const images = [0, 1, 2].map((side) => productArtwork(seed, category.slug, shortTitle, side));
      const sizeOptions =
        category.slug === "baby" ? ["50 ml", "100 ml", "200 ml"] : ["50 ml", "100 ml", "200 ml"];
      generatedProducts.push({
        id: `bb-${String(seed).padStart(3, "0")}`,
        name,
        description: `${name} is a demo product for the Beauty Boutique storefront. Its lightweight everyday formula is designed for a simple, comfortable routine.`,
        brand: "Beauty Boutique",
        category: category.slug,
        subcategory: subcategory.name,
        subcategory_slug: subcategory.slug,
        price,
        sale_price: salePrice,
        stock: seed % 19 === 0 ? 0 : 12 + (seed % 44),
        rating: Number((4.1 + ((seed * 7) % 9) / 10).toFixed(1)),
        reviews_count: 48 + ((seed * 137) % 9800),
        size,
        featured: Boolean(tag),
        tag,
        images,
        tags: [
          ingredient.toLowerCase(),
          benefit.toLowerCase(),
          subcategory.slug,
          seed % 3 === 0 ? "combo" : "everyday",
        ],
        colors: color
          ? [color, COLORS[(seed + 2) % COLORS.length], COLORS[(seed + 4) % COLORS.length]]
          : undefined,
        size_options: sizeOptions,
        variants: sizeOptions.map((variantSize, index) => ({
          id: `${seed}-${index}`,
          label: color ? `${variantSize} · ${color}` : variantSize,
          size: variantSize,
          color,
          price: price + index * 80,
          sale_price: salePrice + index * 60,
          available: seed % 19 !== 0 || index !== 1,
        })),
        benefits: [benefit, "Made for an easy daily routine", "A soft, comfortable finish"],
        ingredients: [ingredient, "Glycerin", "Botanical blend", "Vitamin E"],
        how_to_use: [
          "Apply a small amount to clean, dry skin or hair.",
          "Use as part of your regular routine.",
          "For external use only.",
        ],
        skin_types: category.slug === "skin" ? ["Normal", "Dry", "Combination"] : undefined,
        hair_types: category.slug === "hair" ? ["Straight", "Wavy", "Curly"] : undefined,
        is_new: tag === "New",
        is_bestseller: tag === "Bestseller",
      });
      productNumber += 1;
    }
  }
}

export const DEMO_PRODUCTS = generatedProducts;

export const DEMO_OFFERS: Offer[] = [
  {
    id: "offer-b1g1",
    label: "Buy 1, Get 1 on selected favourites",
    description: "Demo offer · eligible products are marked on their cards",
    discount: 50,
    is_active: true,
  },
  {
    id: "offer-b2g2",
    label: "Buy 2, Get 2 on selected bundles",
    description: "Demo offer · add eligible bundle products to your bag",
    discount: 25,
    is_active: true,
  },
  {
    id: "offer-routine",
    label: "Routine bundles from ₹599",
    description: "Demo offer · explore curated skincare and haircare sets",
    discount: 15,
    is_active: true,
  },
];

export const DEMO_REVIEWS = DEMO_PRODUCTS.map((product) => ({
  product_id: product.id,
  reviews: [
    {
      id: `${product.id}-review-1`,
      product_id: product.id,
      reviewer_name: "Aarohi",
      rating: 5,
      title: "Easy to fit into my routine",
      body: "Demo review content. The texture feels light and the product is simple to use.",
      is_approved: true,
      created_at: "2026-11-18",
    },
    {
      id: `${product.id}-review-2`,
      product_id: product.id,
      reviewer_name: "Nisha",
      rating: 4,
      title: "A pleasant everyday pick",
      body: "Demo review content. I like the finish and the compact packaging.",
      is_approved: true,
      created_at: "2026-10-29",
    },
    {
      id: `${product.id}-review-3`,
      product_id: product.id,
      reviewer_name: "Meera",
      rating: 5,
      title: "Would use again",
      body: "Demo review content. It works well as part of my daily routine.",
      is_approved: true,
      created_at: "2026-10-06",
    },
  ],
}));

export function findDemoCategory(slug: string) {
  return (
    DEMO_CATEGORIES.find((category) => category.slug === slug) ??
    DEMO_CATEGORIES.flatMap((category) => category.sub_categories ?? []).find(
      (category) => category.slug === slug,
    )
  );
}

export function findDemoProductsByCategory(slug: string) {
  const category = findDemoCategory(slug);
  if (!category) return [];
  if (category.parent_id)
    return DEMO_PRODUCTS.filter((product) => product.subcategory_slug === slug);
  return DEMO_PRODUCTS.filter((product) => product.category === slug);
}
