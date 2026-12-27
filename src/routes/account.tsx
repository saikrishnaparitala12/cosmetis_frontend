import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  User,
  Package,
  MapPin,
  ChevronRight,
  Phone,
  Mail,
  Gift,
  Star,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  Heart,
  ShoppingBag,
  MessageCircle,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { commerceRepository } from "@/demo/commerceRepository";
import type { Order, CreateAddressPayload } from "@/lib/api";
import { useCart } from "@/contexts/CartContext";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account — Beauty Boutique" }] }),
  component: AccountPage,
});

type Panel =
  | "profile"
  | "orders"
  | "addresses"
  | "payment"
  | "rewards"
  | "notifications"
  | "reviews"
  | "settings"
  | "help"
  | "wishlist";

const menuItems: {
  icon: typeof Package;
  label: string;
  color: string;
  panel?: Panel;
  href?: string;
}[] = [
  {
    icon: Package,
    label: "Your Orders",
    color: "#00AFEF",
    panel: "orders",
  },
  {
    icon: Gift,
    label: "Referrals",
    color: "#F5A623",
    href: "/refer-and-earn",
  },
  {
    icon: Phone,
    label: "Contact Us",
    color: "#00AFEF",
    href: "/contact",
  },
  {
    icon: MessageCircle,
    label: "Chat with us",
    color: "#59A30E",
    href: "/help",
  },
  {
    icon: Truck,
    label: "Track Orders",
    color: "#9B59B6",
    href: "/track-order",
  },
];

const statusConfig: Record<Order["status"], { label: string; color: string; icon: typeof Clock }> =
  {
    pending: { label: "Pending", color: "#F5A623", icon: Clock },
    confirmed: { label: "Confirmed", color: "#00AFEF", icon: CheckCircle },
    shipped: { label: "Shipped", color: "#9B59B6", icon: Truck },
    delivered: { label: "Delivered", color: "#59A30E", icon: CheckCircle },
    cancelled: { label: "Cancelled", color: "#F04438", icon: XCircle },
  };

function OrdersPanel({ token }: { token: string }) {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", "my"],
    queryFn: () => commerceRepository.getOrders(token),
  });

  if (isLoading) return <PanelSkeleton />;
  if (!orders.length)
    return (
      <EmptyState
        icon={<Package className="h-10 w-10 text-[#C4C4C4]" />}
        title="No orders yet"
        desc="Your orders will appear here once you shop."
      />
    );

  return (
    <div className="flex flex-col gap-3">
      {orders.map((order) => {
        const s = statusConfig[order.status];
        const StatusIcon = s.icon;
        return (
          <div key={order.id} className="rounded-xl border border-[#E6E8E7] bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#727272]">
                #{order.id.slice(0, 8).toUpperCase()}
              </span>
              <span
                className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{ backgroundColor: `${s.color}15`, color: s.color }}
              >
                <StatusIcon className="h-3 w-3" /> {s.label}
              </span>
            </div>
            <div className="flex flex-col gap-1 mb-3">
              {order.items.slice(0, 2).map((item) => (
                <p key={item.product_id} className="text-sm text-[#1D1D1D] truncate">
                  {item.name} <span className="text-[#727272]">× {item.qty}</span>
                </p>
              ))}
              {order.items.length > 2 && (
                <p className="text-xs text-[#727272]">+{order.items.length - 2} more items</p>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-[#F5F5F5] pt-2">
              <span className="text-xs text-[#727272]">
                {order.created_at
                  ? new Date(order.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : ""}
              </span>
              <span className="text-sm font-extrabold text-[#1D1D1D]">
                ₹{order.total.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const emptyAddress: CreateAddressPayload = {
  name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

function AddressesPanel({ token }: { token: string }) {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CreateAddressPayload>(emptyAddress);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => commerceRepository.getAddresses(token),
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string | null; payload: CreateAddressPayload }) =>
      id
        ? commerceRepository.updateAddress(id, payload, token)
        : commerceRepository.saveAddress(payload, token),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      setShowForm(false);
      setForm(emptyAddress);
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => commerceRepository.removeAddress(id, token),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });

  if (isLoading) return <PanelSkeleton />;

  return (
    <div className="flex flex-col gap-3">
      {addresses.map((addr) => (
        <div key={addr.id} className="rounded-xl border border-[#E6E8E7] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-semibold text-[#1D1D1D]">{addr.name}</p>
                {addr.is_default && (
                  <span className="rounded-full bg-[#EBF5E0] px-2 py-0.5 text-[10px] font-bold text-[#59A30E]">
                    Default
                  </span>
                )}
              </div>
              <p className="text-xs text-[#727272]">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ""}
              </p>
              <p className="text-xs text-[#727272]">
                {addr.city}, {addr.state} — {addr.pincode}
              </p>
              <p className="text-xs text-[#727272] mt-0.5">{addr.phone}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setEditingId(addr.id);
                  setForm({
                    name: addr.name,
                    phone: addr.phone,
                    line1: addr.line1,
                    line2: addr.line2 ?? "",
                    city: addr.city,
                    state: addr.state,
                    pincode: addr.pincode,
                    is_default: Boolean(addr.is_default),
                  });
                  setShowForm(true);
                }}
                className="rounded px-2 py-1 text-[10px] font-bold text-[#008BC3] hover:bg-[#F0FAFD]"
              >
                Edit
              </button>
              <button
                aria-label={`Delete address for ${addr.name}`}
                onClick={() => deleteMutation.mutate(addr.id)}
                className="rounded-full p-1.5 hover:bg-[#FFF0F0] transition-colors"
              >
                <Trash2 className="h-4 w-4 text-[#F04438]" />
              </button>
            </div>
          </div>
        </div>
      ))}

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#E6E8E7] py-4 text-sm font-semibold text-[#00AFEF] hover:border-[#00AFEF] transition-colors"
        >
          <Plus className="h-4 w-4" /> Add New Address
        </button>
      ) : (
        <div className="rounded-xl border border-[#E6E8E7] bg-white p-4">
          <p className="text-sm font-bold text-[#1D1D1D] mb-3">
            {editingId ? "Edit Address" : "New Address"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["name", "phone", "line1", "line2", "city", "state", "pincode"] as const).map(
              (field) => (
                <input
                  key={field}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={form[field] as string}
                  onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))}
                  className={`rounded-lg border border-[#E6E8E7] px-3 py-2 text-sm outline-none focus:border-[#00AFEF] ${field === "line1" ? "col-span-2" : ""}`}
                />
              ),
            )}
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => saveMutation.mutate({ id: editingId, payload: form })}
              disabled={saveMutation.isPending}
              className="flex-1 rounded-full bg-[#00AFEF] py-2 text-sm font-bold text-white disabled:opacity-60"
            >
              {saveMutation.isPending ? "Saving…" : editingId ? "Save Changes" : "Save Address"}
            </button>
            <button
              onClick={() => {
                setShowForm(false);
                setForm(emptyAddress);
                setEditingId(null);
              }}
              className="flex-1 rounded-full border border-[#E6E8E7] py-2 text-sm font-bold text-[#727272]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!addresses.length && !showForm && (
        <EmptyState
          icon={<MapPin className="h-10 w-10 text-[#C4C4C4]" />}
          title="No saved addresses"
          desc="Add an address to speed up checkout."
        />
      )}
    </div>
  );
}

function ProfilePanel({ user }: { user: NonNullable<ReturnType<typeof useAuth>["user"]> }) {
  return (
    <div className="flex flex-col gap-3">
      {[
        {
          icon: <User className="h-4 w-4 text-[#00AFEF]" />,
          label: "Full Name",
          value: user.name || "—",
        },
        {
          icon: <Mail className="h-4 w-4 text-[#00AFEF]" />,
          label: "Email",
          value: user.email || "—",
        },
        ...(user.phone
          ? [
              {
                icon: <Phone className="h-4 w-4 text-[#00AFEF]" />,
                label: "Phone",
                value: user.phone,
              },
            ]
          : []),
        {
          icon: <User className="h-4 w-4 text-[#59A30E]" />,
          label: "Role",
          value: user.role || "user",
        },
      ].map((f) => (
        <div key={f.label} className="flex items-center gap-3 rounded-xl bg-[#F5F5F5] p-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm shrink-0">
            {f.icon}
          </div>
          <div>
            <p className="text-[11px] text-[#727272]">{f.label}</p>
            <p className="text-sm font-semibold text-[#1D1D1D] capitalize">{f.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function WishlistPanel() {
  const { wishlist, toggleWish, add } = useCart();
  const { data: allProducts = [], isLoading } = useQuery({
    queryKey: ["products", "all"],
    queryFn: () => commerceRepository.getProducts(),
    enabled: wishlist.length > 0,
  });

  if (isLoading) return <PanelSkeleton />;

  const wishedProducts = allProducts.filter((p) => wishlist.includes(p.id));

  if (!wishedProducts.length)
    return (
      <EmptyState
        icon={<Heart className="h-10 w-10 text-[#C4C4C4]" />}
        title="No items in wishlist"
        desc="Save products you love and find them here."
      />
    );

  return (
    <div className="flex flex-col gap-3">
      {wishedProducts.map((p) => {
        const price = p.sale_price ?? p.price ?? 0;
        const off =
          p.sale_price && p.price && p.price > p.sale_price
            ? Math.round(((p.price - p.sale_price) / p.price) * 100)
            : 0;
        return (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-xl border border-[#E6E8E7] bg-white p-3"
          >
            <Link to="/product/$id" params={{ id: p.id }} className="shrink-0">
              {p.images?.[0] ? (
                <img
                  src={p.images[0]}
                  alt={p.name}
                  className="h-16 w-16 rounded-lg object-cover bg-[#F5F5F5]"
                />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-[#F5F5F5] grid place-items-center">
                  <Package className="h-6 w-6 text-[#C4C4C4]" />
                </div>
              )}
            </Link>
            <div className="flex-1 min-w-0">
              <Link to="/product/$id" params={{ id: p.id }}>
                <p className="text-sm font-semibold text-[#1D1D1D] truncate">{p.name}</p>
              </Link>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-sm font-extrabold text-[#1D1D1D]">₹{price}</span>
                {off > 0 && (
                  <span className="text-[10px] font-bold text-[#59A30E]">{off}% off</span>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                onClick={() => add(p)}
                className="flex items-center gap-1 rounded-full bg-[#00AFEF] px-3 py-1.5 text-[11px] font-bold text-white"
              >
                <ShoppingBag className="h-3 w-3" /> Add
              </button>
              <button
                onClick={() => toggleWish(p.id)}
                className="flex items-center gap-1 rounded-full border border-[#F04438] px-3 py-1.5 text-[11px] font-bold text-[#F04438]"
              >
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ReviewsPanel({ token }: { token: string }) {
  const qc = useQueryClient();
  const [reviewForm, setReviewForm] = useState<
    Record<string, { rating: number; title: string; body: string }>
  >({});
  const [submitted, setSubmitted] = useState<Set<string>>(new Set());

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", "my"],
    queryFn: () => commerceRepository.getOrders(token),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      productId,
      rating,
      title,
      body,
    }: {
      productId: string;
      rating: number;
      title: string;
      body: string;
    }) => commerceRepository.createReview({ product_id: productId, rating, title, body }, token),
    onSuccess: (_, vars) => {
      setSubmitted((prev) => new Set([...prev, vars.productId]));
      qc.invalidateQueries({ queryKey: ["reviews"] });
    },
  });

  if (isLoading) return <PanelSkeleton />;

  const deliveredOrders = orders.filter((o) => o.status === "delivered");

  if (!deliveredOrders.length)
    return (
      <EmptyState
        icon={<Star className="h-10 w-10 text-[#C4C4C4]" />}
        title="No delivered orders"
        desc="You can write reviews after your orders are delivered."
      />
    );

  return (
    <div className="flex flex-col gap-4">
      {deliveredOrders.map((order) =>
        order.items.map((item) => {
          const key = item.product_id;
          const form = reviewForm[key] ?? { rating: 0, title: "", body: "" };
          const isSubmitted = submitted.has(key);
          return (
            <div key={key} className="rounded-xl border border-[#E6E8E7] bg-white p-4">
              <div className="flex items-center gap-3 mb-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover bg-[#F5F5F5] shrink-0"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-lg bg-[#F5F5F5] grid place-items-center shrink-0">
                    <Package className="h-5 w-5 text-[#C4C4C4]" />
                  </div>
                )}
                <p className="text-sm font-semibold text-[#1D1D1D] flex-1 min-w-0 truncate">
                  {item.name}
                </p>
              </div>
              {isSubmitted ? (
                <div className="flex items-center gap-2 rounded-lg bg-[#EBF5E0] px-3 py-2">
                  <CheckCircle className="h-4 w-4 text-[#59A30E]" />
                  <p className="text-sm font-semibold text-[#59A30E]">
                    Review submitted! Thank you.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {/* Star rating */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        onClick={() =>
                          setReviewForm((p) => ({ ...p, [key]: { ...form, rating: s } }))
                        }
                        className="p-0.5"
                      >
                        <Star
                          className={`h-6 w-6 ${s <= form.rating ? "fill-[#F5A623] text-[#F5A623]" : "text-[#C4C4C4]"}`}
                        />
                      </button>
                    ))}
                    <span className="ml-1 text-xs text-[#727272]">
                      {form.rating > 0 ? `${form.rating}/5` : "Tap to rate"}
                    </span>
                  </div>
                  <input
                    placeholder="Review title (optional)"
                    value={form.title}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, [key]: { ...form, title: e.target.value } }))
                    }
                    className="rounded-lg border border-[#E6E8E7] px-3 py-2 text-sm outline-none focus:border-[#00AFEF]"
                  />
                  <textarea
                    placeholder="Share your experience…"
                    rows={3}
                    value={form.body}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, [key]: { ...form, body: e.target.value } }))
                    }
                    className="rounded-lg border border-[#E6E8E7] px-3 py-2 text-sm outline-none focus:border-[#00AFEF] resize-none"
                  />
                  <button
                    disabled={form.rating === 0 || reviewMutation.isPending}
                    onClick={() => reviewMutation.mutate({ productId: key, ...form })}
                    className="rounded-full bg-[#F5A623] py-2 text-sm font-bold text-white disabled:opacity-50"
                  >
                    {reviewMutation.isPending ? "Submitting…" : "Submit Review"}
                  </button>
                </div>
              )}
            </div>
          );
        }),
      )}
    </div>
  );
}

function ComingSoonPanel({ label }: { label: string }) {
  return (
    <EmptyState
      icon={<Star className="h-10 w-10 text-[#C4C4C4]" />}
      title={label}
      desc="This section is coming soon. Stay tuned!"
    />
  );
}

function UtilityPanel({ panel, label }: { panel: Panel; label: string }) {
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [offersUpdates, setOffersUpdates] = useState(false);
  const { data: coupons = [] } = useQuery({
    queryKey: ["active-coupons"],
    queryFn: commerceRepository.getCoupons,
    enabled: panel === "rewards",
  });
  if (panel === "rewards")
    return (
      <div className="space-y-3">
        <p className="text-xs text-[#666]">
          Sample coupon codes for this demo. They are validated locally and do not represent live
          promotions.
        </p>
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-[#D8D8D8] bg-white p-4"
          >
            <div>
              <p className="text-sm font-bold text-[#1D1D1D]">{coupon.code}</p>
              <p className="mt-1 text-xs text-[#666]">{coupon.description}</p>
            </div>
            <Link to="/offers" className="text-xs font-bold text-[#008BC3]">
              See offers
            </Link>
          </div>
        ))}
      </div>
    );
  if (panel === "payment")
    return (
      <div className="border border-[#E6E8E7] bg-white p-5">
        <p className="text-sm font-bold text-[#1D1D1D]">Demo payment choices</p>
        <p className="mt-2 text-xs leading-relaxed text-[#666]">
          UPI, card, wallet and Cash on Delivery are visual selections only. No payment credentials
          are requested or stored.
        </p>
        <Link to="/checkout" className="mt-4 inline-block text-xs font-bold text-[#008BC3]">
          Open demo checkout →
        </Link>
      </div>
    );
  if (panel === "notifications")
    return (
      <div className="space-y-2">
        {[
          { label: "Demo order updates", value: orderUpdates, setter: setOrderUpdates },
          { label: "Offer announcements", value: offersUpdates, setter: setOffersUpdates },
        ].map((item) => (
          <label
            key={item.label}
            className="flex cursor-pointer items-center justify-between border border-[#E6E8E7] bg-white p-4 text-sm font-semibold text-[#333]"
          >
            <span>
              {item.label}
              <span className="mt-1 block text-[11px] font-normal text-[#777]">
                Visual preference only. No messages are sent.
              </span>
            </span>
            <input
              type="checkbox"
              checked={item.value}
              onChange={(event) => item.setter(event.target.checked)}
              className="h-4 w-4 accent-[#00AEEF]"
            />
          </label>
        ))}
      </div>
    );
  if (panel === "settings")
    return (
      <div className="border border-[#E6E8E7] bg-white p-5">
        <p className="text-sm font-bold text-[#1D1D1D]">Account preferences</p>
        <p className="mt-2 text-xs leading-relaxed text-[#666]">
          Your demo profile is stored locally in this browser. Use the profile panel to update your
          name or contact details. No real password or payment data is stored.
        </p>
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined")
              window.localStorage.removeItem("beauty_boutique_demo_session_v1");
            window.location.reload();
          }}
          className="mt-4 border border-[#E53935] px-4 py-2 text-xs font-bold text-[#D33333]"
        >
          Clear demo sign-in
        </button>
      </div>
    );
  if (panel === "help")
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { label: "FAQs", href: "/faq" },
          { label: "Contact us", href: "/contact" },
          { label: "Track order", href: "/track-order" },
          { label: "Help and support", href: "/help" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="border border-[#E6E8E7] bg-white p-4 text-sm font-semibold text-[#008BC3] hover:border-[#00AEEF]"
          >
            {item.label} →
          </a>
        ))}
      </div>
    );
  return <ComingSoonPanel label={label} />;
}

function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#E6E8E7] bg-white py-14 text-center px-6">
      <div className="grid h-20 w-20 place-items-center rounded-full bg-[#F5F5F5]">{icon}</div>
      <p className="text-base font-bold text-[#1D1D1D]">{title}</p>
      <p className="text-sm text-[#727272]">{desc}</p>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-24 rounded-xl bg-[#F5F5F5] animate-pulse" />
      ))}
    </div>
  );
}

function AccountPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, token } = useAuth();
  const [activePanel, setActivePanel] = useState<Panel>("profile");
  const [mobileShowPanel, setMobileShowPanel] = useState(false);

  function handleLogout() {
    logout();
    navigate({ to: "/" });
  }

  function handleMenuClick(panel: Panel) {
    setActivePanel(panel);
    setMobileShowPanel(true);
  }

  const activeMeta = menuItems.find((m) => m.panel === activePanel);
  const panelTitle = activePanel === "profile" ? "Your Profile" : (activeMeta?.label ?? "");

  function renderPanel() {
    if (!isAuthenticated || !user) return null;
    switch (activePanel) {
      case "profile":
        return <ProfilePanel user={user} />;
      case "orders":
        return <OrdersPanel token={token!} />;
      case "addresses":
        return <AddressesPanel token={token!} />;
      case "wishlist":
        return <WishlistPanel />;
      case "reviews":
        return <ReviewsPanel token={token!} />;
      default:
        return <UtilityPanel panel={activePanel} label={activeMeta?.label ?? ""} />;
    }
  }

  return (
    <div className="bg-[#F5F5F5] min-h-full pb-6">
      {/* Profile header */}
      <div className="bg-white border-b border-[#E6E8E7]">
        <div className="mx-auto max-w-7xl px-4 py-5 md:px-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#00AFEF] text-white shadow-md">
              <User className="h-8 w-8" />
            </div>
            <div className="flex-1 min-w-0">
              {isAuthenticated && user ? (
                <>
                  <p className="text-base font-extrabold text-[#1D1D1D] truncate">
                    {user.name || "Hi, Beautiful!"}
                  </p>
                  <p className="text-xs text-[#727272] truncate">{user.email}</p>
                  {user.phone && <p className="text-xs text-[#727272]">{user.phone}</p>}
                </>
              ) : (
                <>
                  <p className="text-base font-extrabold text-[#1D1D1D]">Hi, Beautiful!</p>
                  <p className="text-xs text-[#727272]">Sign in to see orders & rewards</p>
                </>
              )}
            </div>
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="shrink-0 rounded-full border border-[#F04438] px-3 py-1.5 text-[11px] font-bold text-[#F04438] hover:bg-[#FFF0F0] transition-colors"
              >
                Log Out
              </button>
            ) : (
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => navigate({ to: "/sign-in", search: { next: undefined } })}
                  className="rounded-full bg-[#00AFEF] px-4 py-1.5 text-[11px] font-bold text-white"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate({ to: "/register" })}
                  className="rounded-full border border-[#00AFEF] px-4 py-1.5 text-[11px] font-bold text-[#00AFEF]"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 md:px-6 md:grid md:grid-cols-[300px_1fr] md:gap-6">
        {/* Left — menu (hidden on mobile when panel is open) */}
        <div className={`flex flex-col gap-3 ${mobileShowPanel ? "hidden md:flex" : "flex"}`}>
          {/* Menu items */}
          <ul className="overflow-hidden rounded-2xl border border-[#E6E8E7] bg-white divide-y divide-[#E6E8E7]">
            {/* Profile item */}
            {isAuthenticated && (
              <li>
                <button
                  type="button"
                  onClick={() => handleMenuClick("profile")}
                  className={`flex w-full items-center gap-3 px-4 py-4 text-left transition-colors ${activePanel === "profile" ? "bg-[#F0FAFF]" : "hover:bg-[#F5F5F5]"}`}
                >
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#E0F5FF]">
                    <User className="h-5 w-5 text-[#00AFEF]" />
                  </div>
                  <span className="flex-1 text-sm font-semibold text-[#1D1D1D]">Your Profile</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#C4C4C4]" />
                </button>
              </li>
            )}

            {menuItems.map(({ icon: Icon, label, color, panel, href }) => {
              const rowClass = `flex w-full items-center gap-3 px-4 py-4 text-left transition-colors ${panel && activePanel === panel && isAuthenticated ? "bg-[#F0FAFF]" : "hover:bg-[#F5F5F5]"}`;
              const rowContent = (
                <>
                  <div
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
                    style={{ backgroundColor: `${color}15` }}
                  >
                    <Icon className="h-5 w-5" style={{ color }} />
                  </div>
                  <span className="flex-1 text-sm font-semibold text-[#1D1D1D]">{label}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#C4C4C4]" />
                </>
              );

              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      onClick={(event) => {
                        if (!isAuthenticated) {
                          event.preventDefault();
                          navigate({ to: "/sign-in", search: { next: undefined } });
                        }
                      }}
                      className={rowClass}
                    >
                      {rowContent}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        isAuthenticated && panel
                          ? handleMenuClick(panel)
                          : navigate({ to: "/sign-in", search: { next: undefined } })
                      }
                      className={rowClass}
                    >
                      {rowContent}
                    </button>
                  )}
                </li>
              );
            })}

            {!isAuthenticated && (
              <li
                onClick={() => navigate({ to: "/register" })}
                className="flex items-center gap-3 px-4 py-3.5 cursor-pointer hover:bg-[#F5F5F5] transition-colors"
              >
                <div className="grid h-9 w-9 place-items-center rounded-full bg-[#EBF5E0]">
                  <User className="h-4 w-4 text-[#59A30E]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-[#1D1D1D]">Create Account</p>
                  <p className="text-[11px] text-[#727272]">Register for free</p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#C4C4C4]" />
              </li>
            )}
          </ul>
        </div>

        {/* Right — detail panel */}
        <div className={mobileShowPanel ? "block" : "hidden md:block"}>
          {isAuthenticated && user ? (
            <div className="flex flex-col gap-4">
              {/* Mobile back button */}
              <button
                onClick={() => setMobileShowPanel(false)}
                className="flex items-center gap-2 text-sm font-semibold text-[#00AFEF] md:hidden"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <h2 className="text-base font-extrabold text-[#1D1D1D]">{panelTitle}</h2>
              {renderPanel()}
            </div>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-5 rounded-2xl border border-[#E6E8E7] bg-white p-8 text-center">
              <div className="grid h-20 w-20 place-items-center rounded-full bg-[#F5F5F5]">
                <User className="h-10 w-10 text-[#C4C4C4]" />
              </div>
              <div>
                <p className="text-base font-bold text-[#1D1D1D]">Sign in to your account</p>
                <p className="text-sm text-[#727272] mt-1">
                  Access orders, wishlist, rewards & more
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate({ to: "/sign-in", search: { next: undefined } })}
                  className="rounded-full bg-[#00AFEF] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0099d4] transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate({ to: "/register" })}
                  className="rounded-full border border-[#00AFEF] px-6 py-2.5 text-sm font-bold text-[#00AFEF] hover:bg-[#F0FFFC] transition-colors"
                >
                  Register
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
