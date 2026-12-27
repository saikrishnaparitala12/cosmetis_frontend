# Visual comparison notes

## Reference and local captures

- Reference pages inspected: [Mamaearth homepage](https://mamaearth.in/) and [all products](https://mamaearth.in/collections/all-products?page=1).
- Existing local captures: [desktop](../screenshots/beauty-boutique-desktop.png) and [mobile](../screenshots/beauty-boutique-mobile.png).
- The available reference inspection returned semantic page content and links. It did not provide a rendered reference screenshot or computed browser styles, so this is a structural and visual-direction comparison, not a pixel measurement.
- The local captures are already in the repository and were not regenerated during this implementation pass. Later route and interaction work may not appear in them.

## Comparison

| Area | Reference observation | Local implementation |
| --- | --- | --- |
| Storefront frame | Announcement, desktop search/account/cart header, category navigation, and a multi-column footer. | Responsive announcement/header, search and account actions, category navigation, mobile tab bar, and expanded footer. |
| Homepage hierarchy | Promotional hero, ten “Most-Loved” category links, a product rail, promotional sections, brand content, then footer. | Hero carousel, ten category links, product rail, additional local featured collections and ingredient cards, then footer. |
| Catalog | Product count, filters for Category, Sub Category, and Shop by Colour, plus product collection. | Local all-products grid with category/subcategory/colour/rating/price filters, sorting, and load more. |
| Product presentation | Reference merchandising uses its own product photography, copy, visual identity, and trust language. | Original vector demo artwork, Beauty Boutique branding, and local demo product text. No reference certifications or trust claims are copied. |
| Responsive layout | Category and product rails collapse to fewer visible items on smaller screens. | Mobile header and bottom tabs, horizontally browsable category/product rails, and responsive hero artwork. |

## Limits and follow-up

Exact spacing, typography sizes, responsive breakpoints, and pixel similarity have not been measured against the live reference. The local screenshot should be refreshed in a browser after the final build if a current visual QA artifact is needed. In particular, the local art and brand identity are intentionally original, so those regions will not visually match the reference assets.

