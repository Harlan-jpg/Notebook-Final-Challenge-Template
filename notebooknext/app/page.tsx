"use client";

import { signOut } from "firebase/auth";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { RouteGuard, Spinner } from "@/components/RouteGuard";
import { authedFetch } from "@/lib/api";
import { firebaseAuth } from "@/lib/firebase";

function Home() {
  const { user } = useAuth();
  const [apiResult, setApiResult] = useState<string | null>(null);
  const [calling, setCalling] = useState(false);

  async function callProtectedEndpoint() {
    if (!user) return;
    setCalling(true);
    try {
      const res = await authedFetch(user, "/authed");
      setApiResult(`${res.status}: ${await res.text()}`);
    } catch {
      setApiResult("Could not reach the API. Is notebook-nest running?");
    } finally {
      setCalling(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-100 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900">Pocket Notebook</h1>
        <p className="mt-2 text-zinc-600">Signed in as</p>
        <p className="font-medium text-zinc-900">{user?.email}</p>

        {/* Temporary: checks the API accepts our ID token (Step #2.5). */}
        <button
          onClick={callProtectedEndpoint}
          disabled={calling}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 py-2 font-medium text-zinc-900 disabled:opacity-50"
        >
          {calling && <Spinner className="h-4 w-4" />}
          Test protected API
        </button>
        {apiResult && <p className="mt-3 break-words text-sm text-zinc-600">{apiResult}</p>}

        <button
          onClick={() => signOut(firebaseAuth())}
          className="mt-4 w-full rounded-lg bg-zinc-900 py-2 font-medium text-white"
        >
          Log out
        </button>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <RouteGuard require="signed-in">
      <Home />
    </RouteGuard>
  );
}
