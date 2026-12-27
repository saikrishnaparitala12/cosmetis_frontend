import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound } from "lucide-react";
import { isDemoMode } from "@/demo/commerceRepository";
import { useAuth } from "@/contexts/AuthContext";

export const Route = createFileRoute("/verify-otp")({
  validateSearch: (search: Record<string, unknown>) => ({
    phone: typeof search.phone === "string" ? search.phone : "",
  }),
  head: () => ({ meta: [{ title: "Demo OTP — Beauty Boutique" }] }),
  component: VerifyOtpPage,
});

function VerifyOtpPage() {
  const navigate = useNavigate();
  const { phone } = Route.useSearch();
  const { login, isLoading } = useAuth();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (otp.length !== 6) {
      setError("Enter any 6 digits to simulate verification.");
      return;
    }
    try {
      await login(phone || "9876543210");
      navigate({ to: "/account" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Demo verification failed.");
    }
  }
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#F6F7F7] px-4 py-8">
      <section className="w-full max-w-md border border-[#E5E5E5] bg-white p-5 sm:p-8">
        <Link
          to="/forgot-password"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BC3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
        <div className="mt-5 flex items-center gap-3">
          <KeyRound className="h-7 w-7 text-[#00AEEF]" />
          <div>
            <h1 className="text-lg font-bold text-[#1D1D1D]">Verify your number</h1>
            <p className="mt-1 text-xs text-[#666]">
              {phone ? `Sample number ending ${phone.slice(-4)}` : "Demo access"}
            </p>
          </div>
        </div>
        {isDemoMode ? (
          <>
            <p className="mt-4 text-xs leading-relaxed text-[#666]">
              No OTP was sent. Enter any six digits to continue through the simulated account flow.
            </p>
            <form onSubmit={submit} className="mt-4 grid gap-3">
              <label htmlFor="demo-otp" className="text-xs font-bold text-[#333]">
                Demo OTP
              </label>
              <input
                id="demo-otp"
                autoComplete="one-time-code"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="h-12 border border-[#D8D8D8] px-3 text-center text-lg tracking-[.4em] outline-none focus:border-[#00AEEF]"
              />
              {error && (
                <p role="alert" className="text-xs text-[#E53935]">
                  {error}
                </p>
              )}
              <button
                disabled={isLoading}
                className="bg-[#00AEEF] py-3 text-xs font-bold text-white disabled:opacity-60"
              >
                {isLoading ? "Verifying…" : "Verify demo code"}
              </button>
            </form>
          </>
        ) : (
          <p className="mt-5 text-sm text-[#666]">
            OTP verification is available only in demo mode.
          </p>
        )}
      </section>
    </main>
  );
}
