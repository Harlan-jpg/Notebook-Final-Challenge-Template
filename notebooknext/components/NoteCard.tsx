import type { Note } from "@/lib/notes";

/** Longest preview shown on a card; CSS also clamps it to a few lines. */
export const PREVIEW_LENGTH = 200;

export function previewText(content: string, max = PREVIEW_LENGTH): string {
  const text = content.trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/**
 * One note in the grid: its title and a short preview of the content.
 * Reused for every note the API returns; clicking it opens the note.
 */
export function NoteCard({ note, onOpen }: { note: Pick<Note, "title" | "content">; onOpen: () => void }) {
  const preview = previewText(note.content);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col overflow-hidden rounded-2xl bg-white text-left shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="px-3 pt-3.5 pb-4">
        {/* Title row: Step #4 adds the pin button on the right. */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-base font-bold break-words text-zinc-900">{note.title}</h3>
        </div>
        {preview && (
          <p className="mt-3 line-clamp-6 text-sm leading-relaxed break-words whitespace-pre-line text-zinc-700">
            {preview}
          </p>
        )}
      </div>
    </button>
  );
}
