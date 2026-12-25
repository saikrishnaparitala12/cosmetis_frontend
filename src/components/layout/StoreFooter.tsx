import { Link } from "@tanstack/react-router";

const SHOP_LINKS = [
  { label: "Face", to: "/category/skin" },
  { label: "Hair", to: "/category/hair" },
  { label: "Makeup", to: "/category/makeup" },
  { label: "Baby", to: "/category/mom-baby" },
  { label: "Body", to: "/category/bath-body" },
  { label: "All products", to: "/categories" },
] as const;

const ACCOUNT_LINKS = [
  { label: "My account", to: "/account" },
  { label: "Sign in", to: "/sign-in" },
  { label: "Create account", to: "/register" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Shopping bag", to: "/cart" },
] as const;

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly { label: string; to: string }[];
}) {
  return (
    <div>
      <h2 className="mb-3 font-heading text-xs font-bold text-[#1D1D1D]">{title}</h2>
      <ul className="flex flex-col gap-2.5 text-[11px] text-[#555555]">
        {links.map((link) => (
          <li key={link.label}>
            <a href={link.to} className="transition-colors hover:text-[#008BC3]">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StoreFooter() {
  return (
    <footer className="border-t border-[#E4E4E4] bg-[#F6F7F7] px-4 pb-20 pt-8 md:px-6 md:pb-8">
      <div className="mx-auto max-w-[1190px]">
        <div className="grid grid-cols-2 gap-x-7 gap-y-8 sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(3,1fr)] lg:gap-12">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link
              to="/"
              className="font-heading text-lg font-extrabold tracking-tight text-[#00AEEF]"
            >
              Beauty Boutique
            </Link>
            <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-[#555555]">
              Discover skincare, haircare, makeup and personal care favourites in one place.
            </p>
            <Link
              to="/categories"
              className="mt-4 inline-flex h-9 items-center rounded-md bg-[#00AEEF] px-4 text-[10px] font-bold text-white transition hover:bg-[#008BC3]"
            >
              Explore all products
            </Link>
          </div>

          <FooterLinks title="Shop by category" links={SHOP_LINKS} />
          <FooterLinks title="Your account" links={ACCOUNT_LINKS} />
          <FooterLinks
            title="Explore Beauty Boutique"
            links={[
              { label: "Home", to: "/" },
              { label: "All categories", to: "/categories" },
            ]}
          />
        </div>

        <div className="mt-8 flex flex-col items-center gap-2 border-t border-[#DDDFDF] pt-4 text-center md:flex-row md:justify-between md:text-left">
          <p className="text-[10px] text-[#666666]">
            © {new Date().getFullYear()} Beauty Boutique. All rights reserved.
          </p>
          <Link
            to="/categories"
            className="text-[10px] font-semibold text-[#008BC3] hover:underline"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </footer>
  );
}
