// Demo content for public storefront pages (blog, FAQs, stores, policies).
// All text is original Beauty Boutique demo copy — no proprietary claims.

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export const DEMO_FAQS: FaqItem[] = [
  {
    category: "Orders",
    question: "How do I place a demo order?",
    answer:
      "Add products to your bag, tap checkout, enter a delivery address, choose a payment method, and press 'Place Demo Order'. No real payment is taken — this is a fully simulated storefront experience.",
  },
  {
    category: "Orders",
    question: "Can I cancel an order after placing it?",
    answer:
      "Yes — in the demo, orders can be cancelled from your account order history before they are marked as shipped. This is a demonstration action only.",
  },
  {
    category: "Shipping",
    question: "How much does delivery cost?",
    answer:
      "Demo orders above ₹299 ship free. Orders below that amount carry a flat ₹40 shipping fee, shown clearly in your bag before checkout.",
  },
  {
    category: "Shipping",
    question: "How long does delivery take?",
    answer:
      "Demo orders typically arrive within 3–5 business days. The estimated delivery date is shown on the order success page and in order tracking.",
  },
  {
    category: "Returns",
    question: "What is the return policy?",
    answer:
      "Unopened products are eligible for a return or exchange within 7 days of delivery. This is described for demonstration purposes only.",
  },
  {
    category: "Payments",
    question: "Is my payment information stored?",
    answer:
      "No. The demo checkout never collects or stores real payment details. Choose any payment option — the order is placed with a simulated confirmation.",
  },
  {
    category: "Account",
    question: "How do I reset my password?",
    answer:
      "Open the sign-in page and choose 'Forgot password'. In demo mode this simulates an OTP-by-phone flow without sending any real message.",
  },
  {
    category: "Products",
    question: "Are the products photographed on this site real?",
    answer:
      "Product imagery on this demo is original placeholder artwork. It is designed to show placement and proportions only, not an actual product snapshot.",
  },
];

export interface DemoStore {
  id: string;
  name: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  hours: string;
  landmark: string;
}

export const DEMO_STORES: DemoStore[] = [
  {
    id: "store-1",
    name: "Beauty Boutique — Indiranagar",
    area: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
    hours: "10:00 AM – 9:30 PM",
    landmark: "Near 100 Feet Road junction",
  },
  {
    id: "store-2",
    name: "Beauty Boutique — Koramangala",
    area: "Koramangala 5th Block",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560095",
    hours: "10:00 AM – 9:30 PM",
    landmark: "Opposite Forum Mall side gate",
  },
  {
    id: "store-3",
    name: "Beauty Boutique — Andheri West",
    area: "Andheri West",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400053",
    hours: "10:30 AM – 9:00 PM",
    landmark: "Near Infinity Mall, Linking Road",
  },
  {
    id: "store-4",
    name: "Beauty Boutique — Connaught Place",
    area: "Connaught Place",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110001",
    hours: "10:30 AM – 9:00 PM",
    landmark: "Block B, Inner Circle",
  },
  {
    id: "store-5",
    name: "Beauty Boutique — Banjara Hills",
    area: "Banjara Hills Road 12",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500034",
    hours: "10:30 AM – 9:30 PM",
    landmark: "Near GVK One mall",
  },
  {
    id: "store-6",
    name: "Beauty Boutique — Alwarpet",
    area: "Alwarpet",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600018",
    hours: "10:30 AM – 9:00 PM",
    landmark: "TTK Road, opposite Airtel office",
  },
];

export const TRENDING_SEARCHES = [
  "sunscreen",
  "face wash",
  "shampoo",
  "lip balm",
  "serum",
  "baby lotion",
  "hair oil",
  "perfume",
];

export const RECENT_SEARCHES_KEY = "beauty_boutique_recent_searches_v1";

export const TRACKING_STEPS = [
  "Order Placed",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
] as const;

export interface DemoArticle {
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readMinutes: number;
  image: string;
  body: string[];
}

export const DEMO_BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "everyday-skin-routine",
    title: "A simple everyday skin routine that actually sticks",
    excerpt:
      "You don't need a ten-step shelf to see a difference. Here is a practical, beginner-friendly routine built around three honest steps.",
    category: "Skincare",
    author: "Ananya",
    date: "2026-12-04",
    readMinutes: 4,
    image: "/mock/images/hero-everyday.svg",
    body: [
      "Consistency matters more than complexity. A simple routine removes the guesswork and makes it easier to show up every single day.",
      "Start with a gentle face wash that leaves skin comfortable, not squeaky. Follow with a lightweight moisturiser while skin is still damp to help lock in moisture.",
      "In the morning, sunscreen is the most valuable step in your routine. Choose one that feels light enough to wear daily rather than saving it for 'special' days.",
      "At night, keep it minimal: cleanse, apply a serum that targets your main concern, and seal it in with a moisturiser.",
      "Give any new product at least two to four weeks before judging it. Skin turns over slowly, and small consistent changes add up over time.",
    ],
  },
  {
    id: "blog-2",
    slug: "ingredients-guide",
    title: "Beauty ingredients, explained without the jargon",
    excerpt:
      "A plain-language guide to the active ingredients you keep seeing on labels — what they do, who they suit, and what to pair them with.",
    category: "Ingredients",
    author: "Rohan",
    date: "2026-11-21",
    readMinutes: 6,
    image: "/mock/images/hero-routine.svg",
    body: [
      "Beautiful labels can distract from what actually matters: an ingredient you understand, in a sensible concentration.",
      "Vitamin C is an antioxidant that helps brighten the look of skin and supports a more even tone. It is a brightening favourite for morning routines.",
      "Hyaluronic acid is a humectant — it draws moisture into the outer layer of skin. It works for nearly every skin type and layers well.",
      "Niacinamide is a multitasker known for helping the skin look calm, even, and more balanced. It plays nicely with most other ingredients.",
      "The honest rule: ingredients are promises, formulations are delivery. A well-made simple formula reliably beats a crowded one.",
    ],
  },
  {
    id: "blog-3",
    slug: "hair-care-rainy-season",
    title: "Hair care tips for the rainy season",
    excerpt:
      "Humidity can make hair frizzy and scalp feel heavy. Here is how to keep your hair routine simple and comfortable through the rains.",
    category: "Haircare",
    author: "Meera",
    date: "2026-11-09",
    readMinutes: 3,
    image: "/mock/images/hero-favourites.svg",
    body: [
      "Rainy season is about managing excess moisture: frizz, flatness, and a scalp that feels weighed down.",
      "Use a gentle shampoo and focus lather on the scalp rather than the lengths. Condition only the middle to ends so hair isn't weighed down.",
      "Avoid going to bed with wet hair — damp strands are the most fragile. A quick pat-dry and a loose braid before sleeping helps.",
      "Once a week, give your scalp a little extra attention with a scalp-friendly treatment and a light massage.",
    ],
  },
  {
    id: "blog-4",
    slug: "body-care-quick-guide",
    title: "Body care, kept quick and doable",
    excerpt:
      "Skin on the body is easy to ignore until it isn't. A short, realistic guide to keeping body skin comfortable and cared for.",
    category: "Bodycare",
    author: "Sana",
    date: "2026-10-27",
    readMinutes: 4,
    image: "/mock/images/hero-everyday.svg",
    body: [
      "Body skin is thicker than facial skin, but it still benefits from regular cleansing, gentle exfoliation, and moisturising while damp.",
      "A bar or body wash that respects your skin barrier is the everyday base. Scent is a lovely plus, but comfort comes first.",
      "Exfoliate once or twice a week. Dry brushing or a gentle scrub on damp skin keeps things smooth without overdoing it.",
      "Apply lotion or body butter within three minutes of stepping out of the shower. That is the window when moisturiser works hardest.",
    ],
  },
];
