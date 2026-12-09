import { noteBackground, type Note } from "@/lib/notes";
import { PinIcon } from "./PinIcon";

/** Longest preview shown on a card; CSS also clamps it to a few lines. */
export const PREVIEW_LENGTH = 200;

export function previewText(content: string, max = PREVIEW_LENGTH): string {
  const text = content.trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/**
 * One note in the grid: its colour, title, a short preview, and a pin button.
 * The same card is used for pinned and regular notes; clicking the card opens
 * the note, clicking the pin pins or unpins it.
 */
export function NoteCard({
  note,
  onOpen,
  onTogglePin,
  pinBusy = false,
}: {
  note: Pick<Note, "title" | "content" | "color" | "pinned">;
  onOpen: () => void;
  onTogglePin: () => void;
  pinBusy?: boolean;
}) {
  const preview = previewText(note.content);
  return (
    <div
      style={{ backgroundColor: noteBackground(note.color) }}
      className="relative w-full overflow-hidden rounded-2xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
    >
      <button
        type="button"
        onClick={onOpen}
        className="block w-full px-3 pt-3.5 pb-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        {/* Right padding leaves room for the pin button. */}
        <h3 className="line-clamp-2 pr-8 text-base font-bold break-words text-zinc-900">{note.title}</h3>
        {preview && (
          <p className="mt-3 line-clamp-6 text-sm leading-relaxed break-words whitespace-pre-line text-zinc-700">
            {preview}
          </p>
        )}
      </button>
      {/* A sibling of the card button, not inside it: buttons can't be nested. */}
      <button
        type="button"
        onClick={onTogglePin}
        disabled={pinBusy}
        aria-pressed={note.pinned}
        aria-label={note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`}
        title={note.pinned ? "Unpin" : "Pin"}
        className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full text-zinc-900 hover:bg-black/5 disabled:opacity-50"
      >
        <PinIcon filled={note.pinned} />
      </button>
    </div>
  );
}
