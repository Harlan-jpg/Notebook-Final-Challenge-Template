import type { User } from "firebase/auth";
import { afterEach, describe, expect, it, vi } from "vitest";
import { previewText } from "@/components/NoteCard";
import {
  ApiError,
  createNote,
  deleteNote,
  listNotes,
  noteBackground,
  searchNotes,
  sortByUpdated,
  splitPinned,
  updateNote,
  type Note,
} from "./notes";

const user = { getIdToken: async () => "test-token" } as unknown as User;

const note = (id: string, updatedAt: string): Note => ({
  id,
  ownerId: "u",
  title: id,
  content: "",
  color: "gray",
  pinned: false,
  createdAt: updatedAt,
  updatedAt,
});

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn(async () =>
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("notes API client", () => {
  it("sends the Firebase token and returns the notes", async () => {
    const fetchMock = mockFetch(200, [note("a", "2026-01-01T00:00:00.000Z")]);

    const notes = await listNotes(user);

    expect(notes).toHaveLength(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/notes$/);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-token");
  });

  it("posts only title and content", async () => {
    const fetchMock = mockFetch(201, note("a", "2026-01-01T00:00:00.000Z"));

    await createNote(user, { title: "Hi", content: "There", color: "pink", pinned: true });

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      title: "Hi",
      content: "There",
      color: "pink",
      pinned: true,
    });
  });

  it("pins with a PATCH that sends only pinned", async () => {
    const fetchMock = mockFetch(200, { ...note("a", "2026-01-01T00:00:00.000Z"), pinned: true });

    const saved = await updateNote(user, "a", { pinned: true });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/notes\/a$/);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body as string)).toEqual({ pinned: true });
    expect(saved.pinned).toBe(true);
  });

  it("handles 204 No Content on delete", async () => {
    mockFetch(204);
    await expect(deleteNote(user, "a")).resolves.toBeUndefined();
  });

  it("turns validation errors into readable messages", async () => {
    mockFetch(400, { message: ["title should not be empty"], statusCode: 400 });
    await expect(createNote(user, { title: "", content: "" })).rejects.toThrow(
      "title should not be empty",
    );
  });

  it("reports 404 and 401 as ApiError", async () => {
    mockFetch(404, { message: "Not Found" });
    await expect(listNotes(user)).rejects.toBeInstanceOf(ApiError);
    mockFetch(401, { message: "Unauthorized" });
    await expect(listNotes(user)).rejects.toThrow(/log in again/);
  });
});

describe("helpers", () => {
  it("sorts by most recent edit", () => {
    const sorted = sortByUpdated([note("old", "2026-01-01T00:00:00.000Z"), note("new", "2026-02-01T00:00:00.000Z")]);
    expect(sorted.map((n) => n.id)).toEqual(["new", "old"]);
  });

  it("maps the five colours to their hex values, defaulting to gray", () => {
    expect(noteBackground("yellow")).toBe("#FCEDB0");
    expect(noteBackground("blue")).toBe("#CDE1FA");
    expect(noteBackground("green")).toBe("#CFF0DC");
    expect(noteBackground("pink")).toBe("#FAD3E1");
    expect(noteBackground("gray")).toBe("#E4E5E9");
    expect(noteBackground("white")).toBe("#E4E5E9");
  });

  describe("search", () => {
    const notes: Note[] = [
      { ...note("moab", "2026-01-03T00:00:00.000Z"), title: "Trip to Moab", content: "Delicate Arch at sunrise.", pinned: true },
      { ...note("check", "2026-01-02T00:00:00.000Z"), title: "Final checklist", content: "Finish and test the API." },
      { ...note("gift", "2026-01-01T00:00:00.000Z"), title: "Gift ideas", content: "Coffee subscription" },
    ];

    it("matches title or content, ignoring case", () => {
      expect(searchNotes(notes, "moab").map((n) => n.id)).toEqual(["moab"]);
      expect(searchNotes(notes, "api").map((n) => n.id)).toEqual(["check"]);
      expect(searchNotes(notes, "COFFEE").map((n) => n.id)).toEqual(["gift"]);
    });

    it("returns everything for an empty or blank search", () => {
      expect(searchNotes(notes, "")).toHaveLength(3);
      expect(searchNotes(notes, "   ")).toHaveLength(3);
    });

    it("returns nothing when no note matches", () => {
      expect(searchNotes(notes, "zebra")).toEqual([]);
    });

    it("keeps pinned and unpinned matches in their own sections", () => {
      const { pinned, others } = splitPinned(searchNotes(notes, "i"));
      expect(pinned.map((n) => n.id)).toEqual(["moab"]);
      expect(others.map((n) => n.id)).toEqual(["check", "gift"]);
    });
  });

  it("shortens long previews", () => {
    expect(previewText("  short  ")).toBe("short");
    const long = previewText("x".repeat(500));
    expect(long).toHaveLength(201);
    expect(long.endsWith("…")).toBe(true);
  });
});
