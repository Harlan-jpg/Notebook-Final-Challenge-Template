import type { User } from "firebase/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

/** Calls a protected API endpoint with the user's Firebase ID token. */
export async function authedFetch(user: User, path: string, init: RequestInit = {}) {
  const token = await user.getIdToken();
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });
}
