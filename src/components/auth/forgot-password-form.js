"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useState } from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth/client";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

const buttonClass =
  "w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70";

export default function ForgotPasswordForm() {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function run(request, nextStep) {
    setError("");
    setIsLoading(true);

    try {
      const { error } = await request();

      if (error) {
        throw new Error(error.message);
      }

      setStep(nextStep);
    } catch (error) {
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function sendCode(event) {
    event.preventDefault();

    run(
      () =>
        authClient.emailOtp.sendVerificationOtp({
          email,
          type: "forget-password",
        }),
      "reset"
    );
  }

  function resetPassword(event) {
    event.preventDefault();

    run(
      () => authClient.emailOtp.resetPassword({ email, otp, password }),
      "done"
    );
  }

  return (
    <div className="w-full max-w-md">
      <h1 className="mb-2 text-2xl font-bold text-slate-900">
        {step === "done" ? "Password updated" : "Reset your password"}
      </h1>

      <p className="mb-8 text-sm text-slate-500">
        {step === "email" && "Enter your email and we'll send you a code."}
        {step === "reset" &&
          `If an account exists for ${email}, a six-digit code is on its way.`}
        {step === "done" && "You can now sign in with your new password."}
      </p>

      {step === "email" && (
        <form onSubmit={sendCode} className="space-y-5">
          <input
            type="email"
            aria-label="Email address"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />

          <button type="submit" disabled={isLoading} className={buttonClass}>
            <span className="inline-flex items-center justify-center gap-2">{isLoading && <InlineSpinner />}{isLoading ? "Sending" : "Send code"}</span>
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={resetPassword} className="space-y-5">
          <input
            inputMode="numeric"
            aria-label="Verification code"
            placeholder="Six-digit code"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(event) => setOtp(event.target.value.trim())}
            className={inputClass}
          />

          <input
            type="password"
            aria-label="New password"
            placeholder="New password (at least 8 characters)"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />

          <button type="submit" disabled={isLoading} className={buttonClass}>
            <span className="inline-flex items-center justify-center gap-2">{isLoading && <InlineSpinner />}{isLoading ? "Saving" : "Set new password"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOtp("");
              setError("");
              setStep("email");
            }}
            disabled={isLoading}
            className="w-full text-sm font-medium text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send a new code
          </button>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/auth/sign-in" className="font-medium text-indigo-600">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
