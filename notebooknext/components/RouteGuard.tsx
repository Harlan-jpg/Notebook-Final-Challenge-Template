"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "./AuthProvider";

/**
 * "signed-in" pages send signed-out users to /login;
 * "signed-out" pages (login, register) send signed-in users to /.
 */
export function RouteGuard({
  require,
  children,
}: {
  require: "signed-in" | "signed-out";
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const allowed = require === "signed-in" ? !!user : !user;

  useEffect(() => {
    if (!loading && !allowed) router.replace(require === "signed-in" ? "/login" : "/");
  }, [loading, allowed, require, router]);

  if (loading || !allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner />
      </main>
    );
  }
  return <>{children}</>;
}

export function Spinner({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}
