import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Phone, ShieldCheck } from "lucide-react";
import { isDemoMode } from "@/demo/commerceRepository";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset Demo Access — Beauty Boutique" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phone.length !== 10) {
      setError("Enter a 10-digit phone number.");
      return;
    }
    navigate({ to: "/verify-otp", search: { phone } });
  }
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#F6F7F7] px-4 py-8">
      <section className="w-full max-w-md border border-[#E5E5E5] bg-white p-5 sm:p-8">
        <Link
          to="/sign-in"
          search={{ next: undefined }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#008BC3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
        <div className="mt-5 flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-[#00AEEF]" />
          <div>
            <h1 className="text-lg font-bold text-[#1D1D1D]">Forgot your password?</h1>
            <p className="mt-1 text-xs text-[#666]">Simulate account verification</p>
          </div>
        </div>
        {isDemoMode ? (
          <>
            <p className="mt-4 text-xs leading-relaxed text-[#666]">
              Enter a sample phone number to continue. No OTP is sent and no password is reset.
            </p>
            <form onSubmit={submit} className="mt-4 grid gap-3">
              <label htmlFor="reset-phone" className="text-xs font-bold text-[#333]">
                Mobile number
              </label>
              <div className="flex items-center border border-[#D8D8D8] px-3 focus-within:border-[#00AEEF]">
                <Phone className="h-4 w-4 text-[#999]" />
                <input
                  id="reset-phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit number"
                  className="h-11 flex-1 px-2 text-sm outline-none"
                />
              </div>
              {error && (
                <p role="alert" className="text-xs text-[#E53935]">
                  {error}
                </p>
              )}
              <button className="bg-[#00AEEF] py-3 text-xs font-bold text-white hover:bg-[#008BC3]">
                Continue to demo OTP
              </button>
            </form>
          </>
        ) : (
          <p className="mt-5 text-sm text-[#666]">Password reset is unavailable in API mode.</p>
        )}
      </section>
    </main>
  );
}
