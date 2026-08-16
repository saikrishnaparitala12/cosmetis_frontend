import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, Eye, EyeOff, Phone, Lock, User as UserIcon, Mail, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create Account — Mamaearth" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 6)  { setError("Password must be at least 6 characters"); return; }
    try {
      await register({ name, phone, password, email: email || undefined });
      navigate({ to: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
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

      <div className="mx-auto flex w-full max-w-sm flex-col gap-5 px-5 pt-8 pb-10">
        {/* Hero */}
        <div className="text-center">
          <h1 className="text-xl font-extrabold text-[#1D1D1D]">Create Account</h1>
          <p className="mt-1 text-sm text-[#727272]">Join the Mamaearth family today</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Full Name */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Full Name <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#E6E8E7] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20 transition-all"
                required
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Mobile Number <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="w-full rounded-xl border border-[#E6E8E7] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20 transition-all"
                required
              />
            </div>
          </div>

          {/* Email (optional) */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Email Address <span className="text-[#9E9E9E] font-normal">(optional)</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E6E8E7] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#00AFEF] focus:ring-2 focus:ring-[#00AFEF]/20 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Password <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type={showPwd ? "text" : "password"}
                placeholder="Min. 6 characters"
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

          {/* Confirm Password */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#727272]">
              Confirm Password <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C4C4C4]" />
              <input
                type={showPwd ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={`w-full rounded-xl border bg-white py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 transition-all ${
                  confirm && confirm !== password
                    ? "border-[#F04438] focus:border-[#F04438] focus:ring-[#F04438]/20"
                    : "border-[#E6E8E7] focus:border-[#00AFEF] focus:ring-[#00AFEF]/20"
                }`}
                required
              />
            </div>
            {confirm && confirm !== password && (
              <p className="mt-1 text-[11px] text-[#F04438]">Passwords do not match</p>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#F04438]/30 bg-[#FFF5F5] px-3.5 py-3">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F04438] mt-0.5" />
              <p className="text-xs font-medium text-[#F04438] leading-snug">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || phone.length < 10 || password.length < 6 || password !== confirm}
            className="w-full rounded-xl bg-[#00AFEF] py-3.5 text-sm font-extrabold text-white hover:bg-[#0099d4] transition-colors disabled:opacity-60"
          >
            {isLoading ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-[#727272]">
          Already have an account?{" "}
          <Link to="/sign-in" className="font-bold text-[#00AFEF] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
