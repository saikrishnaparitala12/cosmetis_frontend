import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { bannersApi, categoriesApi, productsApi, offersApi, brandsApi } from "@/lib/api";
import { BannerCarousel } from "@/features/banners/BannerCarousel";
import { ProductGrid } from "@/features/products/components/ProductGrid";
import { Truck, RefreshCw, Shield, Leaf, ChevronRight, Star } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beauty Boutique | Natural Skin Care, Hair Care & Beauty Products" },
      { name: "description", content: "Shop Beauty Boutique's toxin-free skincare, haircare, baby care, and beauty products made with natural ingredients." },
    ],
  }),
  component: HomePage,
});

const GOODNESS = [
  { icon: "🌿", label: "100% Natural" },
  { icon: "🐰", label: "Cruelty Free" },
  { icon: "🌱", label: "Toxin Free" },
  { icon: "♻️", label: "Sustainable" },
  { icon: "🏆", label: "MADE SAFE" },
  { icon: "🇮🇳", label: "Made in India" },
];

const FOOTER_FEATURES = [
  { icon: <Truck className="h-5 w-5 text-[#00AFEF]" />, title: "Free Shipping", desc: "on orders above ₹299" },
  { icon: <RefreshCw className="h-5 w-5 text-[#00AFEF]" />, title: "Easy Returns", desc: "30-day return policy" },
  { icon: <Shield className="h-5 w-5 text-[#00AFEF]" />, title: "Made Safe", desc: "Certified products" },
  { icon: <Leaf className="h-5 w-5 text-[#00AFEF]" />, title: "100% Natural", desc: "Toxin-free goodness" },
];

function SectionHeader({ title, subtitle, viewAllTo }: { title: string; subtitle?: string; viewAllTo?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between">
      <div>
        <h2 className="text-[15px] font-extrabold text-[#1D1D1D] md:text-xl">{title}</h2>
        {subtitle && <p className="text-[11px] text-[#9E9E9E] mt-0.5">{subtitle}</p>}
      </div>
      {viewAllTo && (
        <Link to={viewAllTo} className="flex items-center gap-0.5 text-[11px] font-semibold text-[#00AFEF] hover:underline">
          View All <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

function HomePage() {
  const categories = useQuery({ queryKey: ["categories"], queryFn: categoriesApi.getAll });
  const banners = useQuery({ queryKey: ["banners"], queryFn: bannersApi.getAll });
  const products = useQuery({ queryKey: ["products"], queryFn: productsApi.getAll });
  const offers = useQuery({ queryKey: ["offers"], queryFn: offersApi.getAll });
  const brands = useQuery({ queryKey: ["brands"], queryFn: brandsApi.getAll });

  const trending = (products.data ?? []).filter((p) => p.featured).slice(0, 8);
  const bestsellers = (products.data ?? []).slice(0, 10);
  const newArrivals = (products.data ?? []).slice(4, 12);

  return (
    <div className="flex flex-col gap-0 bg-white">

      {/* ── Offer ticker strip ── */}
      {(offers.data?.length ?? 0) > 0 && (
        <div className="bg-[#F04438] text-white">
          <div className="mx-auto max-w-7xl">
            <div className="scrollbar-none flex gap-0 overflow-x-auto">
              {offers.data?.map((o, i) => (
                <div
                  key={o.id}
                  className={`shrink-0 px-4 py-2 text-[11px] font-semibold flex items-center gap-1.5 ${i > 0 ? "border-l border-white/20" : ""}`}
                >
                  <Leaf className="h-3 w-3 shrink-0" />
                  <span className="font-bold whitespace-nowrap">{o.label}</span>
                  {o.description && <span className="text-white/80 whitespace-nowrap">· {o.description}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Hero Banner ── */}
      <section className="w-full">
        <BannerCarousel banners={banners.data ?? []} />
      </section>

      {/* ── Goodness strip ── */}
      <section className="bg-[#EBF5E0] py-2.5 md:py-4">
        <div className="mx-auto max-w-7xl px-3 md:px-6">
          <div className="flex items-center justify-around gap-1 overflow-x-auto scrollbar-none">
            {GOODNESS.map((item) => (
              <div key={item.label} className="flex shrink-0 flex-col items-center gap-0.5 px-1.5">
                <span className="text-lg md:text-2xl">{item.icon}</span>
                <span className="text-[9px] font-bold text-[#59A30E] whitespace-nowrap md:text-[11px]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Shop by Category (desktop only — mobile shows in header) ── */}
      <section className="hidden md:block mx-auto w-full max-w-7xl px-6 pt-7">
        <SectionHeader title="Shop by Category" viewAllTo="/categories" />
        <div className="grid grid-cols-8 gap-3">
          {categories.data?.slice(0, 8).map((c) => (
            <Link
              key={c.id}
              to="/category/$slug"
              params={{ slug: c.slug }}
              className="flex flex-col items-center gap-1.5 group"
            >
              <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl border border-[#E6E8E7] bg-[#F5F5F5] transition-transform group-hover:scale-105">
                {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover" loading="lazy" />}
              </span>
              <span className="text-center text-xs font-semibold text-[#1D1D1D] leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Trending Now ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-4 md:px-6 md:pt-8">
        <p className="mb-2 text-[13px] font-semibold text-[#1D1D1D] md:hidden">Discover our customer's most-loved products</p>
        <SectionHeader title="Trending Now 🔥" subtitle="Most loved by our community" viewAllTo="/categories" />
        <ProductGrid products={trending.length ? trending : (products.data ?? []).slice(0, 8)} />
      </section>

      {/* ── Promotional banner strip ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 md:px-6 md:pt-8">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {[
            { bg: "#FFF3E0", emoji: "☀️", title: "Summer Skincare", sub: "SPF & Sunscreen", to: "/category/skin" },
            { bg: "#EBF5E0", emoji: "🌿", title: "Natural Hair Care", sub: "Shampoo & Oils", to: "/category/hair" },
            { bg: "#FFE0EC", emoji: "💄", title: "Makeup Essentials", sub: "Lips, Eyes & More", to: "/category/makeup" },
          ].map((promo) => (
            <Link
              key={promo.title}
              to={promo.to}
              className="flex items-center gap-3 rounded-xl p-3.5 hover:opacity-90 transition-opacity"
              style={{ backgroundColor: promo.bg }}
            >
              <span className="text-3xl">{promo.emoji}</span>
              <div>
                <p className="text-sm font-extrabold text-[#1D1D1D]">{promo.title}</p>
                <p className="text-[11px] text-[#727272]">{promo.sub}</p>
                <span className="mt-0.5 inline-block text-[11px] font-bold text-[#00AFEF]">Shop Now →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 md:px-6 md:pt-8">
        <SectionHeader title="New Arrivals ✨" subtitle="Fresh off the shelf" viewAllTo="/categories" />
        <ProductGrid products={newArrivals} />
      </section>

      {/* ── Top Brands ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 md:px-6 md:pt-8">
        <SectionHeader title="Top Brands" subtitle="Shop your favourites" viewAllTo="/categories" />
        <div className="scrollbar-none -mx-3 flex gap-2.5 overflow-x-auto px-3 pb-2 md:mx-0 md:grid md:grid-cols-8 md:overflow-visible md:px-0">
          {brands.data?.map((b) => (
            <div
              key={b.id}
              className="grid h-14 w-20 shrink-0 place-items-center rounded-xl border border-[#EBEBEB] bg-white p-2 hover:border-[#00AFEF] hover:shadow-sm transition-all cursor-pointer md:w-auto md:shrink"
            >
              <img
                src={b.logo}
                alt={b.name}
                className="max-h-full max-w-full object-contain"
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                  const parent = e.currentTarget.parentElement as HTMLElement;
                  parent.innerText = b.name;
                  parent.className += " text-[10px] font-bold text-[#1D1D1D] text-center";
                }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── Bestsellers ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 md:px-6 md:pt-8">
        <SectionHeader title="Bestsellers 🏆" subtitle="Loved by millions" viewAllTo="/categories" />
        <ProductGrid products={bestsellers} />
      </section>

      {/* ── Why Beauty Boutique ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 pb-2 md:px-6 md:pt-8">
        <SectionHeader title="Why Beauty Boutique?" />
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {[
            { icon: "🌿", title: "Made Safe Certified", desc: "Certified free from 2500+ harmful chemicals" },
            { icon: "🐰", title: "Cruelty Free", desc: "Never tested on animals" },
            { icon: "🌱", title: "Toxin Free", desc: "No parabens, SLS, or artificial preservatives" },
            { icon: "🌳", title: "Plant a Tree", desc: "We plant a tree for every order" },
          ].map((w) => (
            <div key={w.title} className="flex flex-col items-center gap-1.5 rounded-xl border border-[#E6E8E7] bg-[#F8FFF4] p-3 text-center">
              <span className="text-2xl">{w.icon}</span>
              <p className="text-[11px] font-bold text-[#1D1D1D]">{w.title}</p>
              <p className="text-[10px] text-[#727272] leading-snug">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Customer Reviews ── */}
      <section className="mx-auto w-full max-w-7xl px-3 pt-5 md:px-6 md:pt-8">
        <SectionHeader title="What Our Customers Say 💬" />
        <div className="scrollbar-none -mx-3 flex gap-2.5 overflow-x-auto px-3 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {[
            { name: "Priya S.", rating: 5, text: "Absolutely love the Vitamin C serum! My skin has never looked better. Highly recommend!", product: "Vitamin C Face Serum" },
            { name: "Rahul M.", rating: 5, text: "The onion hair oil is a game changer. My hair fall has reduced significantly in just 4 weeks.", product: "Onion Hair Oil" },
            { name: "Ananya K.", rating: 4, text: "Great natural products. The face wash is gentle and leaves skin feeling fresh and clean.", product: "Ubtan Face Wash" },
          ].map((r) => (
            <div key={r.name} className="shrink-0 w-[260px] md:w-auto rounded-xl border border-[#EBEBEB] bg-white p-3.5">
              <div className="flex items-center gap-0.5 mb-2">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-[#F5A623] text-[#F5A623]" />
                ))}
              </div>
              <p className="text-[12px] text-[#1D1D1D] leading-relaxed">"{r.text}"</p>
              <div className="mt-2.5 flex items-center justify-between">
                <p className="text-[11px] font-bold text-[#1D1D1D]">{r.name}</p>
                <p className="text-[10px] text-[#9E9E9E]">{r.product}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="mt-8 border-t border-[#EBEBEB] bg-[#F8F8F8] px-3 py-6 md:px-6">
        <div className="mx-auto max-w-7xl">
          {/* Features row */}
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {FOOTER_FEATURES.map((f) => (
              <div key={f.title} className="flex items-center gap-2 rounded-xl bg-white p-2.5 border border-[#EBEBEB]">
                {f.icon}
                <div>
                  <p className="text-[11px] font-bold text-[#1D1D1D]">{f.title}</p>
                  <p className="text-[10px] text-[#9E9E9E]">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Links */}
          <div className="mt-6 grid grid-cols-2 gap-5 text-xs md:grid-cols-5">
            <div className="col-span-2 md:col-span-1">
              <span className="text-lg font-black text-[#00AFEF] tracking-tight">Beauty Boutique</span>
              <p className="text-[11px] text-[#9E9E9E] leading-relaxed mt-2.5">
                Asia's 1st brand with MADE SAFE certified products. Toxin-free, natural, and sustainable.
              </p>
              <div className="flex gap-2.5 mt-3">
                {[
                  <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />,
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />,
                ].map((d, i) => (
                  <a key={i} href="#" className="grid h-7 w-7 place-items-center rounded-full bg-[#EBEBEB] text-[#727272] hover:bg-[#00AFEF] hover:text-white transition-colors">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">{d}</svg>
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-2.5 font-bold text-[#1D1D1D]">Shop</h4>
              <ul className="flex flex-col gap-1.5 text-[#9E9E9E]">
                <li><Link to="/categories" className="hover:text-[#00AFEF]">All Categories</Link></li>
                <li><Link to="/search" className="hover:text-[#00AFEF]">Search</Link></li>
                <li><Link to="/cart" className="hover:text-[#00AFEF]">Cart</Link></li>
                <li><Link to="/wishlist" className="hover:text-[#00AFEF]">Wishlist</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-2.5 font-bold text-[#1D1D1D]">Support</h4>
              <ul className="flex flex-col gap-1.5 text-[#9E9E9E]">
                <li><a href="#" className="hover:text-[#00AFEF]">Contact Us</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">FAQs</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Shipping Policy</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Returns</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-2.5 font-bold text-[#1D1D1D]">Company</h4>
              <ul className="flex flex-col gap-1.5 text-[#9E9E9E]">
                <li><a href="#" className="hover:text-[#00AFEF]">About Us</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Blog</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Careers</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Store Locator</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-2.5 font-bold text-[#1D1D1D]">Legal</h4>
              <ul className="flex flex-col gap-1.5 text-[#9E9E9E]">
                <li><a href="#" className="hover:text-[#00AFEF]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Terms of Use</a></li>
                <li><a href="#" className="hover:text-[#00AFEF]">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-5 flex flex-col items-center gap-2 border-t border-[#EBEBEB] pt-4 md:flex-row md:justify-between">
            <p className="text-[10px] text-[#9E9E9E]">© 2026 Beauty Boutique. All rights reserved.</p>
            <div className="flex items-center gap-1.5">
              {["visa", "mastercard", "upi", "paytm"].map((p) => (
                <span key={p} className="rounded border border-[#EBEBEB] bg-white px-2 py-0.5 text-[9px] font-bold uppercase text-[#9E9E9E]">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
