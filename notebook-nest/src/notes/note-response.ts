import type { Types } from 'mongoose';

/** The shape every notes endpoint returns to the apps. */
export interface NoteResponse {
  id: string;
  ownerId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

/** A note as it comes back from a `.lean()` query or `doc.toObject()`. */
export interface StoredNote {
  _id: Types.ObjectId | string;
  ownerId: string;
  title: string;
  content?: string;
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
    createdAt: new Date(note.createdAt).toISOString(),
    updatedAt: new Date(note.updatedAt).toISOString(),
  };
}
