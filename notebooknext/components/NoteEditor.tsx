"use client";

import type { User } from "firebase/auth";
import { useCallback, useEffect, useState } from "react";
import {
  createNote,
  deleteNote,
  errorMessage,
  getNote,
  updateNote,
  type Note,
} from "@/lib/notes";
import { ConfirmDialog } from "./ConfirmDialog";
import { Spinner } from "./RouteGuard";

/**
 * Create or edit a note. With a noteId it loads that note from the API;
 * without one it starts a new note. The parent updates its list through
 * onSaved and onDeleted, so the notes screen changes straight away.
 */
export function NoteEditor({
  user,
  noteId,
  onClose,
  onSaved,
  onDeleted,
}: {
  user: User;
  noteId: string | null;
  onClose: () => void;
  onSaved: (note: Note) => void;
  onDeleted: (id: string) => void;
}) {
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(noteId !== null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Load the latest copy of an existing note.
  useEffect(() => {
    if (noteId === null) return;
    let cancelled = false;
    getNote(user, noteId)
      .then((loaded) => {
        if (cancelled) return;
        setNote(loaded);
        setTitle(loaded.title);
        setContent(loaded.content);
      })
      .catch((err) => !cancelled && setLoadError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [user, noteId]);

  const busy = saving || deleting;
  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  // Escape closes the editor (the confirm dialog handles Escape itself).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const changed = note ? title !== note.title || content !== note.content : true;
  const canSave = title.trim() !== "" && changed && !busy && !loading && !loadError;

  async function save() {
    if (!title.trim()) {
      setError("Give your note a title.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const input = { title: title.trim(), content };
      const saved = note ? await updateNote(user, note.id, input) : await createNote(user, input);
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!note) return;
    setDeleting(true);
    try {
      await deleteNote(user, note.id);
      onDeleted(note.id);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setDeleting(false);
      setConfirmingDelete(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-stretch justify-center bg-black/30 sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={note ? "Edit note" : "New note"}
        className="flex w-full max-w-2xl flex-col bg-white shadow-xl sm:h-[80vh] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between gap-2 p-4">
          <button
            type="button"
            onClick={close}
            aria-label="Back to notes"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            {note && (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                disabled={busy}
                aria-label="Delete note"
                className="flex h-10 w-10 items-center justify-center rounded-full text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                </svg>
              </button>
            )}
            <button
              type="button"
              onClick={save}
              disabled={!canSave}
              className="flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 text-sm font-semibold text-brand hover:bg-zinc-200 disabled:text-zinc-400 disabled:hover:bg-zinc-100"
            >
              {saving && <Spinner className="h-4 w-4" />}
              Save
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-1 items-center justify-center text-brand">
            <Spinner />
          </div>
        ) : loadError ? (
          <p role="alert" className="flex-1 px-6 py-10 text-center text-zinc-600">
            {loadError}
          </p>
        ) : (
          <div className="flex flex-1 flex-col px-6 pb-6">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              aria-label="Title"
              maxLength={200}
              autoFocus={!note}
              className="w-full text-3xl font-bold text-zinc-900 placeholder:text-zinc-300 focus:outline-none"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing…"
              aria-label="Note"
              className="mt-4 w-full flex-1 resize-none text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete this note?"
          message="This permanently removes the note from all of your devices."
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  );
}
