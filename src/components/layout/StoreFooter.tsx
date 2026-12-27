import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, RotateCcw, Truck } from "lucide-react";
import { commerceRepository } from "@/demo/commerceRepository";
import { DEMO_SITE_CONFIG } from "@/demo/siteConfig";

const ABOUT_LINKS = [
  { label: "About us", to: "/about" },
  { label: "Track order", to: "/track-order" },
  { label: "Contact us", to: "/contact" },
  { label: "Beauty Notes blog", to: "/blog" },
  { label: "Stores", to: "/store-locator" },
  { label: "Sitemap", to: "/sitemap" },
  { label: "Returns and replacements", to: "/return-policy" },
] as const;

const TOP_CATEGORY_LINKS = [
  { label: "Home", to: "/" },
  { label: "Face", to: "/category/skin" },
  { label: "Hair", to: "/category/hair" },
  { label: "Makeup", to: "/category/makeup" },
  { label: "Baby", to: "/category/mom-baby" },
  { label: "Rosemary range", to: "/search?q=rosemary" },
  { label: "Ubtan products", to: "/search?q=ubtan" },
  { label: "Rice range", to: "/search?q=rice" },
  { label: "Body lotion", to: "/search?q=body%20lotion" },
  { label: "All products", to: "/all-products" },
  { label: "Blog", to: "/blog" },
  { label: "Plant goodness", to: "/plant-goodness" },
  { label: "Store locator", to: "/store-locator" },
] as const;

const INFORMATION_LINKS = [
  { label: "Privacy policy", to: "/privacy-policy" },
  { label: "Return policy", to: "/return-policy" },
  { label: "Terms and conditions", to: "/terms-and-conditions" },
  { label: "30-day money-back information", to: "/money-back-guarantee" },
  { label: "Cashback terms", to: "/terms-and-conditions-cashback" },
  { label: "B1G1 offer terms", to: "/terms-and-conditions-b1g1" },
  { label: "Refund policy", to: "/refund-policy" },
] as const;

const SOCIAL_LINKS = [
  { label: "Facebook", mark: "f", href: "https://www.facebook.com/" },
  { label: "X", mark: "X", href: "https://x.com/" },
  { label: "Instagram", mark: "ig", href: "https://www.instagram.com/" },
  { label: "YouTube", mark: "▶", href: "https://www.youtube.com/" },
  { label: "Pinterest", mark: "P", href: "https://www.pinterest.com/" },
  { label: "LinkedIn", mark: "in", href: "https://www.linkedin.com/" },
] as const;

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; to: string }[];
}) {
  return (
    <section>
      <h2 className="mb-3 font-heading text-sm font-bold text-[#1D1D1D]">{title}</h2>
      <ul className="flex flex-col gap-2.5 text-xs text-[#555555]">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.to} className="transition-colors hover:text-[#008BC3]">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ServiceNote({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Truck;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#E4E7E4] bg-white p-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#F1F7ED] text-[#4D6250]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm font-bold text-[#1D1D1D]">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-[#666666]">{description}</span>
      </span>
    </div>
  );
}

export function StoreFooter() {
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const brandName = siteContent?.organizationName ?? DEMO_SITE_CONFIG.brandName;
  const freeShippingThreshold = siteContent?.free_shipping_threshold ?? DEMO_SITE_CONFIG.freeShippingThreshold;
  const tagline = siteContent?.tagline ?? "Everyday skincare, haircare, makeup and personal care, gathered in one easy-to-browse storefront.";
  const footerTitle = typeof siteContent?.footer?.title === "string"
    ? siteContent.footer.title
    : "Everyday beauty, easy to explore";
  const footerNote = typeof siteContent?.footer?.note === "string"
    ? siteContent.footer.note
    : "Browse face, hair, makeup, baby and body care collections, discover routine ideas in Beauty Notes, and compare sample products in one place.";
  const socialHref = (key: string, fallback: string) => {
    const value = siteContent?.socials?.[key];
    return typeof value === "string" && value.trim() ? value : fallback;
  };
  const socials = SOCIAL_LINKS.map((social) => ({
    ...social,
    href: socialHref(social.label.toLowerCase(), social.href),
  }));

  return (
    <footer className="border-t border-[#E4E4E4] bg-[#F6F7F7] px-4 pb-20 pt-9 md:px-6 md:pb-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-[1.05fr_1.25fr_1.2fr_0.9fr] lg:gap-9">
          <section className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link
              to="/"
              className="font-heading text-xl font-extrabold tracking-tight text-[#00AEEF]"
            >
              {brandName}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#555555]">
              {tagline}
            </p>
            <Link
              to="/all-products"
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-[#00AEEF] px-5 text-sm font-bold text-white transition hover:bg-[#008BC3]"
            >
              Explore all products
            </Link>
          </section>

          <FooterLinks title="About & support" links={ABOUT_LINKS} />
          <FooterLinks title="Top categories" links={TOP_CATEGORY_LINKS} />
          <FooterLinks title="Information" links={INFORMATION_LINKS} />

          <section className="col-span-2 sm:col-span-3 lg:col-span-4">
            <h2 className="mb-3 font-heading text-sm font-bold text-[#1D1D1D]">
              Show us some love on social media
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${social.label}`}
                  title={social.label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-[#D8DDD8] bg-white text-sm font-bold text-[#384238] transition hover:border-[#00AEEF] hover:text-[#008BC3]"
                >
                  {social.mark}
                </a>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#727272]">
              These are platform links; connect official Beauty Boutique profiles before launch.
            </p>
          </section>
        </div>

        <div className="mt-9 grid gap-3 border-y border-[#DDDFDF] py-5 sm:grid-cols-3">
          <ServiceNote
            icon={Truck}
            title="Free demo shipping"
            description={`Shown for sample orders of ₹${freeShippingThreshold.toLocaleString("en-IN")} or more.`}
          />
          <ServiceNote
            icon={RotateCcw}
            title="Returns information"
            description="Review the demo return and replacement details."
          />
          <ServiceNote
            icon={CreditCard}
            title="Demo checkout options"
            description="COD and other payment choices are simulated only."
          />
        </div>

        <section className="border-b border-[#DDDFDF] py-6">
          <h2 className="font-heading text-lg font-bold text-[#1D1D1D]">
            {footerTitle}
          </h2>
          <p className="mt-2 max-w-5xl text-sm leading-relaxed text-[#555555]">
            {footerNote} {brandName} is an independent storefront demo with original placeholder
            artwork and locally stored shopping activity.
          </p>
          <details className="mt-3 max-w-5xl">
            <summary className="w-fit cursor-pointer text-sm font-bold text-[#008BC3] hover:underline">
              Show more
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[#555555]">
              Prices, reviews, ingredients, delivery estimates and promotional examples are demo
              content. The storefront does not process payments, dispatch products, or make
              clinical, certification or environmental claims. Explore the category pages,
              all-products catalogue, store locator and support pages to see the rest of the local
              experience.
            </p>
          </details>
        </section>

        <div className="mt-5 flex flex-col gap-3 text-xs text-[#666666] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Beauty Boutique. All rights reserved.</p>
          <p>Demo payment choices: UPI · Card · Cash on Delivery. No payments are processed.</p>
          <a href="/sitemap" className="font-semibold text-[#008BC3] hover:underline">
            Sitemap
          </a>
        </div>
      </div>
    </footer>
  );
}
