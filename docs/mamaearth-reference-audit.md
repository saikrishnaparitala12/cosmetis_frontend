# Mamaearth storefront reference audit

**Reference URLs:** [Homepage](https://mamaearth.in/) · [All products](https://mamaearth.in/collections/all-products?page=1)

This audit records the public page structure and the provided reference HTML and category screenshot. The web inspection exposed semantic content and links, while the supplied HTML exposed carousel sizing classes. Browser computed styles for the live site were not available in this workspace, so values marked *approximation* are deliberate and should not be presented as measured pixels.

## Verified page structure

### Homepage

- A narrow announcement area contains rotating offer messages and shop actions.
- Desktop header includes brand mark, product search, app promotion, and cart.
- Primary navigation has Face, Hair, Makeup, Baby, All Products, Blog, Plant Goodness, and Store Locator. Face, Hair, Makeup, and Baby expose subcategory links.
- The “Most-Loved by Customers” rail has 10 categories in this order: B1G1 Sale, Lip Balm, Face, Baby, Hair, Body, Lipstick, New Launch, Rice, Perfume.
- The product rail follows the category labels and has a “View all products” action.
- Homepage continues with promotional artwork and product collections, followed by brand information and a multi-column footer.

### All products

- The public collection page shows a product count, filter entry point, and filters named Category, Sub Category, and Shop by Colour.
- Filters can be cleared and applied; the page includes a responsive product collection.
- The page uses the same product merchandising patterns as the homepage.

## Details from supplied reference markup and screenshot

| Element | Reference detail | Confidence |
| --- | --- | --- |
| Category tab icons | 28 × 28 px SVGs | Supplied markup |
| Category tabs | 10 desktop, 6 medium, 3 mobile | Supplied slider classes |
| Product cards | 5 desktop, 3 medium, 1 mobile | Supplied slider classes |
| Main text | `#1d1d1d` | Supplied markup |
| Primary action | `#00aeef` / nearby blue variants | Supplied markup |
| Promotion and discount | Yellow `#ffc300`, red `#e53935` | Supplied markup |
| Surface | White with light neutral `#f6f7f7` panels | Supplied markup |
| Font | Open Sans body; Poppins heading use appears in supplied styling | Supplied markup |

## Local route audit

| Area | Existing route/component | Audit finding |
| --- | --- | --- |
| Homepage | `/`, `BannerCarousel`, product carousels | Local hero artwork, responsive banners, category rail, featured collections, and ingredient cards. |
| Catalog | `/categories`, `/category/$slug`, `/all-products` | Local demo catalog with category, subcategory, colour, rating, and price filters, sorting, and load more. |
| Product detail | `/product/$id` | Local product and variant pricing, delivery estimate, demo reviews, FAQ, related items, and Buy Now. |
| Search | `/search` | Searches the local catalog. |
| Cart | `/cart`, `CartDrawer`, `CartContext` | Local cart with variant-aware pricing, quantities, coupon application, savings, and shipping progress. |
| Checkout | `/checkout`, `/order-success/$id` | Validated local demo checkout with simulated payment selection and local order confirmation. |
| Auth/account | `/sign-in`, `/register`, `/account`, `/forgot-password`, `/verify-otp` | Local demo authentication, account panels, saved addresses, and simulated recovery. |
| Wishlist | `/wishlist` | Local wishlist using demo catalog products. |
| Offers/content | `/offers`, `/blog`, `/blog/$slug`, plus public `$page` routes | Local coupons, demo articles, support/policy pages, locator, referral, and brand pages. |
| Tracking | `/track-order` | Local demo order lookup and timeline. |
| Admin | `/admin/*` | Separate admin route tree; preserve its layout and API behavior. |

## Implementation direction

- Keep the current React 19 + TanStack Start + TanStack Router + Tailwind 4 stack.
- Add an explicit `VITE_DATA_SOURCE=mock` default and a typed demo repository over local data.
- Generate 100+ original Beauty Boutique demo products and local, permission-safe product artwork. Do not reuse Mamaearth brand names, proprietary images, certifications, or legal copy.
- Keep checkout simulated and label it as demo; do not connect payment processors.
- Persist cart, wishlist, demo user, addresses, orders, coupons, and recent searches with SSR-safe storage helpers.
- Keep `/admin/*` unchanged except for shared build-compatible tokens/components.

## Screenshot and measurement notes

- Local desktop and mobile screenshots are in `screenshots/beauty-boutique-desktop.png` and `screenshots/beauty-boutique-mobile.png`.
- The web inspection exposed semantic page content and links, not a rendered screenshot or browser computed styles. No live reference screenshot or pixel-level match is claimed. See `docs/visual-comparison.md` for the practical comparison notes and limitations.
- Measurements above are taken from supplied markup and screenshot context. Any other dimensions used in the local implementation are visual approximations.
