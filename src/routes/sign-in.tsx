import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, Eye, EyeOff, Phone, Lock, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/sign-in")({
  head: () => ({ meta: [{ title: "Sign In — Mamaearth" }] }),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const search = useSearch({ strict: false }) as { next?: string };
  const nextPath = search?.next ?? "/account";
  const [phone, setPhone]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await login(phone.trim(), password);
      navigate({ to: nextPath as any });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect phone or password.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[#E6E8E7] px-4 py-3">
        <button
          onClick={() => navigate({ to: "/account" })}
          className="grid h-8 w-8 place-items-center text-[#727272]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <img
          src="https://images.mamaearth.in/wysiwyg/mamaearth-logo.png?format=auto&fit=scale"
          alt="Mamaearth"
          className="h-7 object-contain"
        />
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-5 pt-10 pb-10">
        {/* Hero */}
        <div className="text-center">
          <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-[#EBF5E0]">
            <img
              src="https://images.mamaearth.in/wysiwyg/mamaearth-logo.png?format=auto&fit=scale"
              alt=""
              className="h-9 object-contain"
            />
          </div>
          <h1 className="text-xl font-extrabold text-[#1D1D1D]">Welcome Back!</h1>
          <p className="mt-1 text-sm text-[#727272]">Sign in to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="Enter your mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="w-full rounded-xl border border-[#E6E8E7] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20 transition-all"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type={showPwd ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E6E8E7] bg-white py-3 pl-10 pr-10 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C4C4C4] hover:text-[#727272]"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F04438]/30 bg-[#FFF5F5] px-3.5 py-3">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F04438] mt-0.5" />
              <p className="text-xs font-medium text-[#F04438] leading-snug">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || phone.length < 10 || password.length < 6}
            className="w-full rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white hover:bg-[#0099d4] transition-colors disabled:opacity-60"
          >
            {isLoading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#727272]">
          New to Mamaearth?{" "}
          <Link to="/register" className="font-bold text-[#00AFEF] hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
