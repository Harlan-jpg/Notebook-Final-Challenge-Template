"use client";

import { signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { AuthCard, inputClass, linkClass, primaryButtonClass } from "@/components/AuthCard";
import { PasswordField } from "@/components/PasswordField";
import { RouteGuard, Spinner } from "@/components/RouteGuard";
import { authErrorMessage } from "@/lib/auth-errors";
import { firebaseAuth } from "@/lib/firebase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(firebaseAuth(), email.trim(), password);
      // RouteGuard sends the now signed-in user to the main screen.
    } catch (err) {
      setError(authErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <RouteGuard require="signed-out">
      <AuthCard
        title="Log in"
        subtitle="Your notes, on every device."
        footer={
          <>
            No account yet?{" "}
            <Link href="/register" className={linkClass}>
              Create one
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold text-zinc-800">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className={primaryButtonClass}
          >
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>
      </AuthCard>
    </RouteGuard>
  );
}
