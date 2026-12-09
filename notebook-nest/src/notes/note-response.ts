import type { Types } from 'mongoose';
import { DEFAULT_NOTE_COLOR, type NoteColor } from './note-colors.js';

/** The shape every notes endpoint returns to the apps. */
export interface NoteResponse {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

/** A note as it comes back from a `.lean()` query or `doc.toObject()`. */
export interface StoredNote {
  _id: Types.ObjectId | string;
  ownerId: string;
  title: string;
  content?: string;
  color?: NoteColor;
  pinned?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Turns a stored note into the API response (MongoDB's `_id` becomes `id`). */
export function toNoteResponse(note: StoredNote): NoteResponse {
  return {
    id: String(note._id),
    ownerId: note.ownerId,
    title: note.title,
    content: note.content ?? '',
    // Notes saved during Step #3 have neither field: give them the defaults.
    color: note.color ?? DEFAULT_NOTE_COLOR,
    pinned: note.pinned ?? false,
    createdAt: new Date(note.createdAt).toISOString(),
    updatedAt: new Date(note.updatedAt).toISOString(),
  };
}
