import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { isDemoMode } from "@/demo/commerceRepository";
import { ArrowLeft, Eye, EyeOff, Phone, Lock, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/sign-in")({
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  head: () => ({ meta: [{ title: "Sign In — Beauty Boutique" }] }),
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const search = Route.useSearch();
  const nextPath = search?.next ?? "/account";
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await login(phone.trim(), isDemoMode ? undefined : password);
      navigate({ to: nextPath === "/checkout" ? "/checkout" : "/account" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect phone or password.");
    }
  }

  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-[#F7F9F5] px-4 py-8">
      <section className="w-full max-w-md rounded-2xl border border-[#E8ECE8] bg-white p-5 shadow-sm sm:p-8">
        <button
          onClick={() => navigate({ to: "/account" })}
          className="mb-5 inline-flex items-center gap-1 text-xs font-semibold text-[#727272] hover:text-[#00AFEF]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to account
        </button>

        {/* Hero */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-[#E8F7FC] text-sm font-black tracking-tight text-[#00AFEF]">
            BB
          </div>
          <h1 className="text-xl font-extrabold text-[#1D1D1D]">Welcome Back!</h1>
          <p className="mt-1 text-sm text-[#727272]">Sign in to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">Mobile Number</label>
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

          {/* Password is only needed in API mode. */}
          {!isDemoMode && (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#727272]">Password</label>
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
          )}

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F04438]/30 bg-[#FFF5F5] px-3.5 py-3">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F04438] mt-0.5" />
              <p className="text-xs font-medium text-[#F04438] leading-snug">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || phone.length < 10 || (!isDemoMode && password.length < 6)}
            className="w-full rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white hover:bg-[#0099d4] transition-colors disabled:opacity-60"
          >
            {isLoading ? "Signing in…" : isDemoMode ? "Sign In" : "Sign In"}
          </button>
        </form>

        {isDemoMode && (
          <div className="mt-3 flex justify-center">
            <Link
              to="/forgot-password"
              className="text-[11px] font-semibold text-[#008BC3] hover:underline"
            >
              Forgot password? Simulate OTP
            </Link>
          </div>
        )}

        {isDemoMode && (
          <div className="mt-4 border-t border-[#E6E8E7] pt-4">
            <p className="mb-2 text-center text-[10px] text-[#727272]">
              Demo access only. Use a sample phone number; no OTP is sent.
            </p>
            <button
              type="button"
              onClick={async () => {
                try {
                  await login("9876543210");
                  navigate({ to: nextPath === "/checkout" ? "/checkout" : "/account" });
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Demo sign-in failed.");
                }
              }}
              className="w-full border border-[#00AEEF] py-2.5 text-xs font-bold text-[#008BC3] hover:bg-[#F0FAFD]"
            >
              Continue with demo account
            </button>
          </div>
        )}

        <p className="mt-5 text-center text-xs text-[#727272]">
          New to Beauty Boutique?{" "}
          <Link to="/register" className="font-bold text-[#00AFEF] hover:underline">
            Create Account
          </Link>
        </p>
      </section>
    </div>
  );
}
