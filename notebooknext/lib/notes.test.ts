import type { User } from "firebase/auth";
import { afterEach, describe, expect, it, vi } from "vitest";
import { previewText } from "@/components/NoteCard";
import { ApiError, createNote, deleteNote, listNotes, sortByUpdated, type Note } from "./notes";

const user = { getIdToken: async () => "test-token" } as unknown as User;

const note = (id: string, updatedAt: string): Note => ({
  id,
  ownerId: "u",
  title: id,
  content: "",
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

    await createNote(user, { title: "Hi", content: "There" });

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ title: "Hi", content: "There" });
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

  it("shortens long previews", () => {
    expect(previewText("  short  ")).toBe("short");
    const long = previewText("x".repeat(500));
    expect(long).toHaveLength(201);
    expect(long.endsWith("…")).toBe(true);
  });
});
