"use client";

import Image from "next/image";
import { signOut, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { firebaseAuth } from "@/lib/firebase";
import { errorMessage, listNotes, sortByUpdated, type Note } from "@/lib/notes";
import { NoteCard } from "./NoteCard";
import { NoteEditor } from "./NoteEditor";
import { Spinner } from "./RouteGuard";

/** null: editor closed. "new": creating a note. Otherwise the id being edited. */
type Editing = null | "new" | string;

/** The main Pocket Notebook screen: header, the user's notes, and the editor. */
export function NotesScreen({ user }: { user: User }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing>(null);

  // Bumped by "Try again" to run the effect below again.
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listNotes(user)
      .then((loaded) => {
        if (cancelled) return;
        setNotes(loaded);
        setError(null);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user, reloadKey]);

  function retry() {
    setLoading(true);
    setReloadKey((key) => key + 1);
  }

  // Keep the grid in step with the editor without reloading everything.
  function handleSaved(saved: Note) {
    setNotes((current) => sortByUpdated([saved, ...current.filter((n) => n.id !== saved.id)]));
  }
  function handleDeleted(id: string) {
    setNotes((current) => current.filter((n) => n.id !== id));
  }

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Image src="/pocket-notebook-logo.svg" alt="" width={30} height={30} className="shrink-0" />
            <h1 className="truncate text-lg font-bold text-zinc-900 sm:text-xl">Pocket Notebook</h1>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-4">
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="flex items-center gap-1.5 rounded-lg bg-brand px-3 py-2.5 font-semibold whitespace-nowrap text-white hover:bg-brand-dark sm:px-4"
            >
              <span aria-hidden className="text-lg leading-none">+</span>
              New note
            </button>
            <button
              type="button"
              onClick={() => signOut(firebaseAuth())}
              className="rounded-lg px-2 py-2.5 font-semibold whitespace-nowrap text-brand hover:underline"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <h2 className="mb-4 text-sm font-semibold tracking-wider text-zinc-500 uppercase">Notes</h2>

        {loading ? (
          <div className="flex justify-center py-20 text-brand">
            <Spinner />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-red-200 bg-white p-10 text-center">
            <p className="font-semibold text-zinc-900">Couldn&apos;t load your notes</p>
            <p className="mt-1 text-zinc-600">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-5 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              Try again
            </button>
          </div>
        ) : notes.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-zinc-300 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-zinc-900">No notes yet</p>
            <p className="mt-1 text-zinc-600">Create your first note to get started.</p>
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="mt-5 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              New note
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] items-start gap-3.5">
            {notes.map((note) => (
              <li key={note.id}>
                <NoteCard note={note} onOpen={() => setEditing(note.id)} />
              </li>
            ))}
          </ul>
        )}
      </main>

      {editing !== null && (
        <NoteEditor
          // A new key gives each opened note a fresh editor.
          key={editing}
          user={user}
          noteId={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
