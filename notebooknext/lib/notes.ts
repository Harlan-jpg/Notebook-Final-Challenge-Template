import type { User } from "firebase/auth";
import { authedFetch } from "./api";

/** A note as the API returns it. */
export type Note = {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type NoteInput = { title: string; content: string };

/** A failed API call, with a message the user can read. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function messageFor(status: number, serverMessage?: string): string {
  switch (status) {
    case 400:
      return serverMessage ?? "Please check the note and try again.";
    case 401:
      return "Your session has expired. Please log in again.";
    case 403:
    case 404:
      return "That note could not be found. It may have been deleted.";
    default:
      return "Something went wrong on the server. Please try again.";
  }
}

/** Sends a request to the notes API and returns the parsed JSON body. */
async function request<T>(user: User, path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await authedFetch(user, path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Is notebook-nest running?");
  }

  if (!res.ok) {
    // Nest sends { message } where message is a string or a list of strings.
    const body = await res.json().catch(() => null);
    const raw = body?.message;
    const serverMessage = Array.isArray(raw) ? raw.join(". ") : raw;
    throw new ApiError(res.status, messageFor(res.status, serverMessage));
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export const listNotes = (user: User) => request<Note[]>(user, "/notes");

export const getNote = (user: User, id: string) => request<Note>(user, `/notes/${id}`);

export const createNote = (user: User, input: NoteInput) =>
  request<Note>(user, "/notes", { method: "POST", body: JSON.stringify(input) });

export const updateNote = (user: User, id: string, input: Partial<NoteInput>) =>
  request<Note>(user, `/notes/${id}`, { method: "PATCH", body: JSON.stringify(input) });

export const deleteNote = (user: User, id: string) =>
  request<void>(user, `/notes/${id}`, { method: "DELETE" });

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
}

/** Newest edit first, matching the order the API returns. */
export function sortByUpdated(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
