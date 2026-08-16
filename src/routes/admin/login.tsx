import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowLeft, Heart, KeyRound, LogIn, ShieldCheck } from "lucide-react";
import axios from "axios";
import { setAdminToken, getAdminToken } from "@/lib/api/admin";

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
});

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getAdminToken()) navigate({ to: "/admin/dashboard" });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/api/users/admin-login`, { email, token });
      if (!data.success) throw new Error(data.message || "Login failed");
      const jwt = data.data?.token;
      if (!jwt) throw new Error("No token received");
      setAdminToken(jwt);
      navigate({ to: "/admin/dashboard" });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Invalid credentials");
      } else {
        setError(err instanceof Error ? err.message : "Login failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(0,175,239,0.22),transparent_36%),linear-gradient(135deg,#0c4a6e,#0369a1_58%,#0284c7)] px-4 py-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center">
        <div className="grid w-full overflow-hidden rounded-lg border border-white/10 bg-white shadow-2xl lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left panel */}
          <section className="hidden bg-slate-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <Link to="/" className="inline-flex w-max items-center gap-2 text-sm font-bold text-white/75 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Back to website
            </Link>
            <div>
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded bg-[#00AFEF] text-white">
                <Heart className="h-7 w-7" />
              </span>
              <h1 className="text-4xl font-bold">Beauty Boutique Admin</h1>
              <p className="mt-4 max-w-sm leading-7 text-white/70">
                Manage products, categories, banners, brands, and offers from one secure place.
              </p>
            </div>
            <div className="rounded border border-white/10 bg-white/5 p-4 text-sm text-white/70">
              Use your admin email and the 6-digit code from Google Authenticator.
            </div>
          </section>

          {/* Right panel */}
          <section className="p-6 sm:p-10">
            <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#00AFEF] lg:hidden">
              <ArrowLeft className="h-4 w-4" />
              Back to website
            </Link>

            <div className="mb-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded bg-sky-50 text-[#00AFEF]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">Admin Login</h2>
              <p className="mt-2 text-sm text-slate-500">Enter your email and Google Authenticator code.</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-600">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-[#00AFEF]"
                  placeholder="admin@beauty.com"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-slate-600">Authenticator Code</span>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                    inputMode="numeric"
                    maxLength={6}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pl-10 text-sm tracking-[0.35em] text-slate-900 outline-none focus:ring-2 focus:ring-[#00AFEF]"
                    placeholder="000000"
                  />
                </div>
              </label>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={loading || token.length !== 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-3 text-sm font-bold text-white hover:bg-[#0095cc] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            <div className="mt-6 rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              New admin device?{" "}
              <Link to="/admin/setup-2fa" className="font-bold text-[#00AFEF] hover:text-[#0095cc]">
                Setup 2FA
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
