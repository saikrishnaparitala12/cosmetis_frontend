import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Copy, Heart, KeyRound, QrCode, ShieldCheck } from "lucide-react";
import { adminAuthApi } from "@/contexts/AdminAuthContext";
import { getApiErrorMessage } from "@/lib/api/client";

export const Route = createFileRoute("/admin/setup-2fa")({
  component: Setup2FAPage,
});

function Setup2FAPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "qr" | "verify" | "done">("email");
  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!email) {
      setError("Email is required");
      return;
    }

    setLoading(true);
    try {
      const response = await adminAuthApi.setup2FA({ email });
      setSecret(response.data.secret);
      setOtpauthUrl(response.data.otpauth_url);
      setStep("qr");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to start 2FA setup"));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!token || token.length !== 6) {
      setError("Please enter a valid 6-digit code");
      return;
    }

    setLoading(true);
    try {
      await adminAuthApi.verify2FASetup({ email, token });
      setStep("done");
    } catch (err) {
      setError(getApiErrorMessage(err, "Verification failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(0,175,239,0.22),transparent_36%),linear-gradient(135deg,#0c4a6e,#0369a1_58%,#0284c7)] px-4 py-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-2xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-lg border border-white/10 bg-white shadow-2xl">
          <div className="p-6 sm:p-10">
            {step === "email" ? (
              <Link
                to="/admin/login"
                className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#00AFEF]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to login
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStep("email")}
                className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#00AFEF]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            )}

            <div className="mb-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded bg-sky-50 text-[#00AFEF]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">Setup 2FA</h2>
              <p className="mt-2 text-sm text-slate-500">
                {step === "email" && "Enter your email to start 2FA setup."}
                {step === "qr" && "Scan the QR code with Google Authenticator."}
                {step === "verify" && "Enter the 6-digit code from the app."}
                {step === "done" && "2FA is now enabled!"}
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {step === "email" && (
              <form onSubmit={handleSendCode} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-600">
                    Admin Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-[#00AFEF]"
                    placeholder="admin@beauty.com"
                  />
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-3 text-sm font-bold text-white hover:bg-[#0095cc] disabled:opacity-60"
                >
                  <QrCode className="h-4 w-4" />
                  {loading ? "Generating..." : "Generate QR Code"}
                </button>
              </form>
            )}

            {step === "qr" && (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(otpauthUrl)}`}
                      alt="QR Code for Google Authenticator"
                      className="h-52 w-52"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-2 text-sm font-semibold text-slate-700">
                    Or enter this secret manually:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 rounded bg-white px-3 py-2 text-sm font-mono text-slate-800 border border-slate-200">
                      {secret}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(secret)}
                      className="rounded p-2 text-slate-500 hover:text-[#00AFEF]"
                      title="Copy secret"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                  <p className="font-semibold">After scanning, click below to verify.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setStep("verify")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-3 text-sm font-bold text-white hover:bg-[#0095cc]"
                >
                  <KeyRound className="h-4 w-4" />
                  I've scanned the code
                </button>
              </div>
            )}

            {step === "verify" && (
              <form onSubmit={handleVerify} className="space-y-5">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                  Enter the 6-digit code from Google Authenticator to verify.
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-slate-600">
                    Authentication Code
                  </span>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={token}
                      onChange={(event) =>
                        setToken(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                      inputMode="numeric"
                      maxLength={6}
                      className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pl-10 text-sm tracking-[0.35em] text-slate-900 outline-none focus:ring-2 focus:ring-[#00AFEF]"
                      placeholder="000000"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading || token.length !== 6}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00AFEF] px-4 py-3 text-sm font-bold text-white hover:bg-[#0095cc] disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {loading ? "Verifying..." : "Verify & Enable"}
                </button>
              </form>
            )}

            {step === "done" && (
              <div className="space-y-6 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                  <ShieldCheck className="h-10 w-10 text-green-600" />
                </div>
                <p className="text-lg font-bold text-green-700">2FA Enabled Successfully!</p>
                <p className="text-sm text-slate-500">
                  You can now log in with your email and Google Authenticator code.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ to: "/admin/login" })}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00AFEF] px-6 py-3 text-sm font-bold text-white hover:bg-[#0095cc]"
                >
                  Go to Login
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
