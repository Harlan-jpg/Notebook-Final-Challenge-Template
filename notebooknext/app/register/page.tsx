"use client";

import { createUserWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useState } from "react";
import { AuthCard, inputClass, linkClass, primaryButtonClass } from "@/components/AuthCard";
import { PasswordField } from "@/components/PasswordField";
import { RouteGuard, Spinner } from "@/components/RouteGuard";
import { authErrorMessage } from "@/lib/auth-errors";
import { firebaseAuth } from "@/lib/firebase";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string, confirm: string): string | null {
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (password !== confirm) return "Passwords don't match.";
  return null;
}

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate(email, password, confirm);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      // Creating the account also signs the user in.
      await createUserWithEmailAndPassword(firebaseAuth(), email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <RouteGuard require="signed-out">
      <AuthCard
        title="Create account"
        subtitle="Create an account to save your notes."
        footer={
          <>
            Already have an account?{" "}
            <Link href="/login" className={linkClass}>
              Back to log in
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
            autoComplete="new-password"
          />
          <PasswordField
            id="confirm"
            label="Confirm password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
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
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      </AuthCard>
    </RouteGuard>
  );
}
