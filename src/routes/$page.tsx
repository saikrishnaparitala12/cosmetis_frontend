import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, CircleHelp, MapPin, MessageCircle, Sprout } from "lucide-react";
import { DEMO_FAQS, DEMO_STORES } from "@/demo/content";
import { commerceRepository } from "@/demo/commerceRepository";
import type { SiteStore } from "@/lib/api/site-content";

export const Route = createFileRoute("/$page")({ component: StoreInfoPage });

type InfoContent = {
  title: string;
  intro: string;
  paragraphs: string[];
  links?: { label: string; href: string }[];
};

const INFO_PAGES: Record<string, InfoContent> = {
  about: {
    title: "About Beauty Boutique",
    intro: "A friendly place to find the products that fit your everyday routine.",
    paragraphs: [
      "Beauty Boutique is an independent storefront demo built to make browsing skincare, haircare, makeup and personal care feel simple.",
      "Our catalogue, offers, reviews and delivery details are sample content created for this demo. Product artwork is original placeholder imagery and can be replaced with approved brand assets.",
      "We believe a useful shop should help you compare products clearly, understand what is in your bag and make a confident choice at your own pace.",
    ],
  },
  contact: {
    title: "Contact us",
    intro:
      "Send our demo support team a note. This form stays in your browser and does not send a message.",
    paragraphs: [
      "For this demo, use the sample contact details below. Replace them with verified business information before launch.",
      "Email: hello@beautyboutique.example · Phone: +91 90000 00000 · Monday to Saturday, 9:00 AM to 6:00 PM IST",
    ],
  },
  faq: {
    title: "Frequently asked questions",
    intro: "Quick answers about shopping and demo orders.",
    paragraphs: [],
  },
  help: {
    title: "Help and support",
    intro: "Find help with demo orders, delivery, products and your account.",
    paragraphs: [
      "This storefront runs on local sample data. A demo order is only saved in this browser and does not create a shipment or payment.",
    ],
    links: [
      { label: "Track a demo order", href: "/track-order" },
      { label: "Frequently asked questions", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  "shipping-policy": {
    title: "Shipping information",
    intro: "Sample delivery details for the Beauty Boutique demo.",
    paragraphs: [
      "Demo delivery is estimated at 3–5 business days. Orders worth ₹299 or more show free delivery; smaller demo orders include a ₹40 shipping charge.",
      "No parcel is created or shipped. Replace these demonstration details with an approved shipping policy before a real store launch.",
    ],
  },
  "return-policy": {
    title: "Returns and replacements",
    intro: "Sample return information for this demo storefront.",
    paragraphs: [
      "This demo does not dispatch products, so it cannot accept a real return or replacement request.",
      "For a production store, add verified return windows, product eligibility, pickup coverage and support instructions here.",
    ],
  },
  "privacy-policy": {
    title: "Privacy overview",
    intro: "This demo keeps shopping activity in your browser.",
    paragraphs: [
      "Cart contents, wishlist items and simulated account or order details are stored locally in browser storage for demonstration purposes.",
      "Do not enter real passwords, payment details or sensitive personal information. This page is a product demo placeholder, not a complete legal privacy notice.",
    ],
  },
  "terms-and-conditions": {
    title: "Terms of use",
    intro: "The Beauty Boutique storefront is an interactive product demo.",
    paragraphs: [
      "Prices, product descriptions, offers, reviews and delivery information are simulated and may not reflect real merchandise or services.",
      "No real payment, shipment, booking or support request is made through this demo. Replace this page with business-approved terms before publishing a live shop.",
    ],
  },
  "money-back-guarantee": {
    title: "30-day money-back information",
    intro: "Demo information about money-back offers.",
    paragraphs: [
      "Beauty Boutique does not make a money-back guarantee. No products are sold or payments collected in this local demo.",
      "A live store should publish its approved eligibility, time limits, exclusions and request process here before advertising a guarantee.",
    ],
    links: [{ label: "Read returns and replacements information", href: "/return-policy" }],
  },
  "terms-and-conditions-cashback": {
    title: "Cashback terms",
    intro: "Sample terms for a future cashback experience.",
    paragraphs: [
      "Cashback amounts displayed in a live offer would need approved eligibility, expiry and redemption rules. This demo issues no cashback or account credit.",
    ],
    links: [{ label: "Browse demo offers", href: "/offers" }],
  },
  "terms-and-conditions-b1g1": {
    title: "Buy one, get one offer terms",
    intro: "Information for sample promotional offers.",
    paragraphs: [
      "Any B1G1 example in this storefront is simulated. There is no real promotion, purchase, stock reservation or fulfilment.",
      "A production offer should include its eligible products, dates, quantity limits and other approved conditions.",
    ],
    links: [{ label: "Browse demo offers", href: "/offers" }],
  },
  "refund-policy": {
    title: "Refund information",
    intro: "Refund information for the local storefront demo.",
    paragraphs: [
      "No payment is taken in this demo, so no refund can be issued. Payment choices shown at checkout are visual selections only.",
      "Add the business-approved refund timelines and process before connecting a real checkout.",
    ],
    links: [{ label: "Read returns and replacements information", href: "/return-policy" }],
  },
  sitemap: {
    title: "Sitemap",
    intro: "Jump to the main sections of the Beauty Boutique demo.",
    paragraphs: [
      "Use these links to explore shopping, account, support and information pages in the local storefront.",
    ],
    links: [
      { label: "Home", href: "/" },
      { label: "All products", href: "/all-products" },
      { label: "Categories", href: "/categories" },
      { label: "Offers", href: "/offers" },
      { label: "Account", href: "/account" },
      { label: "Blog", href: "/blog" },
      { label: "Track order", href: "/track-order" },
      { label: "Contact us", href: "/contact" },
      { label: "Store locator", href: "/store-locator" },
      { label: "Privacy policy", href: "/privacy-policy" },
    ],
  },
  "plant-goodness": {
    title: "Small choices, thoughtful care",
    intro: "Explore a calmer approach to everyday beauty routines.",
    paragraphs: [
      "Beauty Boutique is an independent demo brand. We focus on clear product information, considered routines and practical choices that make everyday care easier.",
      "The products and ingredients shown in this catalogue are sample content. No certification, environmental or clinical claim is made by this demo.",
    ],
  },
  "refer-and-earn": {
    title: "Share a little goodness",
    intro: "Try the referral experience using this sample code.",
    paragraphs: [
      "Your demo referral code is BBFRIEND. Copy it and share it with someone exploring the storefront.",
      "The referral flow is simulated. No account credit, referral reward or payment is issued.",
    ],
  },
};

function StoreInfoPage() {
  const { page } = Route.useParams();
  const { data: siteContent } = useQuery({
    queryKey: ["site-content"],
    queryFn: commerceRepository.getSiteContent,
  });
  const apiInfo = siteContent?.pages?.[page];
  const info = apiInfo
    ? {
        title: apiInfo.title ?? INFO_PAGES[page]?.title ?? page,
        intro: apiInfo.intro ?? "",
        paragraphs: apiInfo.paragraphs ?? [],
        links: apiInfo.links,
      }
    : INFO_PAGES[page];
  const [contactSent, setContactSent] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [storeQuery, setStoreQuery] = useState("");
  const [referralCopied, setReferralCopied] = useState(false);
  const stores = siteContent?.stores?.length ? siteContent.stores : DEMO_STORES;
  const faqs = siteContent?.faqs?.length ? siteContent.faqs : DEMO_FAQS;
  const matchingStores = useMemo(
    () =>
      stores.filter((store) =>
        `${store.name} ${store.city} ${store.state} ${store.pincode}`
          .toLowerCase()
          .includes(storeQuery.trim().toLowerCase()),
      ),
    [storeQuery, stores],
  );

  if (page === "store-locator")
    return <StoreLocator query={storeQuery} setQuery={setStoreQuery} stores={matchingStores} />;
  if (!info) return <NotFoundPage />;

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setContactSent(true);
    setContactName("");
    setContactEmail("");
    setContactMessage("");
  }

  async function copyReferral() {
    try {
      await navigator.clipboard.writeText("BBFRIEND");
      setReferralCopied(true);
      window.setTimeout(() => setReferralCopied(false), 1800);
    } catch {
      setReferralCopied(true);
    }
  }

  return (
    <main className="min-h-[55vh] bg-white pb-16 md:pb-10">
      <div className="border-b border-[#E5E5E5] bg-[#F6F7F7]">
        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-12">
          <nav className="mb-3 text-xs text-[#777]">
            <Link to="/" className="hover:text-[#008BC3]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#333]">{info.title}</span>
          </nav>
          <h1 className="font-heading text-2xl font-bold text-[#1D1D1D] md:text-4xl">
            {info.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#555]">{info.intro}</p>
        </div>
      </div>
      <div className="mx-auto max-w-[1120px] px-4 py-7 md:px-6">
        {page === "faq" ? (
          <div className="max-w-3xl divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold text-[#1D1D1D]">
                  <span>
                    <span className="mr-2 text-[10px] font-bold uppercase tracking-wide text-[#008BC3]">
                      {faq.category}
                    </span>
                    {faq.question}
                  </span>
                  <span className="text-lg text-[#008BC3] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#666]">{faq.answer}</p>
              </details>
            ))}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <section className="max-w-3xl space-y-4">
              {info.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-7 text-[#555]">
                  {paragraph}
                </p>
              ))}
              {page === "contact" && (
                <form
                  onSubmit={submitContact}
                  className="mt-6 grid gap-3 border border-[#E5E5E5] bg-[#FAFAFA] p-4 md:p-5"
                >
                  <label className="grid gap-1 text-xs font-semibold text-[#333]">
                    Your name
                    <input
                      required
                      value={contactName}
                      onChange={(event) => setContactName(event.target.value)}
                      className="border border-[#DADADA] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#00AEEF]"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-[#333]">
                    Email
                    <input
                      required
                      type="email"
                      value={contactEmail}
                      onChange={(event) => setContactEmail(event.target.value)}
                      className="border border-[#DADADA] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#00AEEF]"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-[#333]">
                    How can we help?
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(event) => setContactMessage(event.target.value)}
                      className="resize-y border border-[#DADADA] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#00AEEF]"
                    />
                  </label>
                  <button className="w-fit bg-[#00AEEF] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008BC3]">
                    Send demo message
                  </button>
                  {contactSent && (
                    <p role="status" className="text-xs font-semibold text-[#28733A]">
                      Your message was recorded as a demo. Nothing was sent.
                    </p>
                  )}
                </form>
              )}
              {page === "refer-and-earn" && (
                <button
                  type="button"
                  onClick={() => void copyReferral()}
                  className="mt-3 inline-flex items-center gap-2 border border-[#00AEEF] px-4 py-2.5 text-xs font-bold text-[#008BC3]"
                >
                  {referralCopied ? "Code ready: BBFRIEND" : "Copy BBFRIEND"}
                </button>
              )}
            </section>
            <aside className="h-fit border border-[#E5E5E5] bg-[#F8FAFA] p-5">
              <h2 className="text-sm font-bold text-[#1D1D1D]">Explore the demo</h2>
              <div className="mt-4 flex flex-col gap-3">
                {info.links?.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between border-b border-[#E5E5E5] pb-3 text-xs font-semibold text-[#008BC3] hover:underline"
                  >
                    {link.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ))}
                {!info.links && (
                  <>
                    <a
                      href="/all-products"
                      className="text-xs font-semibold text-[#008BC3] hover:underline"
                    >
                      Browse all products →
                    </a>
                    <a
                      href="/offers"
                      className="text-xs font-semibold text-[#008BC3] hover:underline"
                    >
                      See demo offers →
                    </a>
                  </>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function StoreLocator({
  query,
  setQuery,
  stores,
}: {
  query: string;
  setQuery: (value: string) => void;
  stores: Array<(typeof DEMO_STORES)[number] | SiteStore>;
}) {
  return (
    <main className="min-h-[55vh] bg-white pb-16 md:pb-10">
      <div className="border-b border-[#E5E5E5] bg-[#F6F7F7]">
        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-12">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#008BC3]">
            Sample locations
          </p>
          <h1 className="font-heading text-2xl font-bold text-[#1D1D1D] md:text-4xl">
            Find a Beauty Boutique
          </h1>
          <p className="mt-2 text-sm text-[#555]">
            These are fictional demo locations. Search by city, area or pincode.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-[1120px] px-4 py-6 md:px-6">
        <label className="mb-5 flex max-w-xl items-center gap-2 border border-[#D8D8D8] px-3">
          <MapPin className="h-4 w-4 text-[#008BC3]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Enter city, area or pincode"
            className="h-11 min-w-0 flex-1 text-sm outline-none"
          />
        </label>
        {stores.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <article key={store.id} className="border border-[#E5E5E5] p-4">
                <h2 className="text-sm font-bold text-[#1D1D1D]">{store.name}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#666]">
                  {store.area}, {store.city}, {store.state} {store.pincode}
                </p>
                <p className="mt-2 text-xs text-[#666]">{store.landmark}</p>
                <p className="mt-3 border-t border-[#EEE] pt-3 text-[11px] text-[#555]">
                  Demo hours: {store.hours}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-[#666]">
            No sample locations match that search.
          </div>
        )}
      </div>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <CircleHelp className="h-10 w-10 text-[#00AEEF]" />
      <h1 className="mt-3 text-2xl font-bold text-[#1D1D1D]">Page not found</h1>
      <p className="mt-2 text-sm text-[#666]">We could not find this Beauty Boutique page.</p>
      <Link to="/" className="mt-5 bg-[#00AEEF] px-5 py-2.5 text-xs font-bold text-white">
        Go to home
      </Link>
    </main>
  );
}
