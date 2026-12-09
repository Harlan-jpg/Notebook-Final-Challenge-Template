import type { User } from "firebase/auth";
import { authedFetch } from "./api";

/** The five note colours. Names and hex values match the API and the mobile apps. */
export const NOTE_COLORS = [
  { name: "yellow", label: "Yellow", hex: "#FCEDB0" },
  { name: "blue", label: "Blue", hex: "#CDE1FA" },
  { name: "green", label: "Green", hex: "#CFF0DC" },
  { name: "pink", label: "Pink", hex: "#FAD3E1" },
  { name: "gray", label: "Gray", hex: "#E4E5E9" },
] as const;

export type NoteColor = (typeof NOTE_COLORS)[number]["name"];

/** Colour of a new note until the user picks one (the API uses the same default). */
export const DEFAULT_NOTE_COLOR: NoteColor = "gray";

/** The background hex for a colour name; unknown names get the default colour. */
export function noteBackground(color: string | undefined): string {
  const match = NOTE_COLORS.find((c) => c.name === color);
  return (match ?? NOTE_COLORS.find((c) => c.name === DEFAULT_NOTE_COLOR)!).hex;
}

/** A note as the API returns it. */
export type Note = {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NoteInput = { title: string; content: string; color?: NoteColor; pinned?: boolean };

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

/** Sends only the fields given; pin or unpin with { pinned: true | false }. */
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

/**
 * Notes whose title or content contains the search text, ignoring case.
 * An empty or blank search returns every note.
 */
export function searchNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase();
  if (!q) return notes;
  return notes.filter(
    (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
  );
}

/** Splits notes into the pinned and regular sections; each note lands in exactly one. */
export function splitPinned(notes: Note[]): { pinned: Note[]; others: Note[] } {
  return {
    pinned: notes.filter((n) => n.pinned),
    others: notes.filter((n) => !n.pinned),
  };
}
