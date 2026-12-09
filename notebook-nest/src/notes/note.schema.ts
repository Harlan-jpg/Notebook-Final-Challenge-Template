import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';
import { DEFAULT_NOTE_COLOR, NOTE_COLORS, type NoteColor } from './note-colors.js';

/**
 * A note stored in MongoDB (collection: "notes").
 *
 * `timestamps: true` makes Mongoose fill in createdAt and updatedAt for us.
 * Every @Prop names its type explicitly so the schema does not depend on
 * decorator metadata.
 */
@Schema({ collection: 'notes', timestamps: true })
export class Note {
  /** Firebase UID of the user who owns the note. Indexed: every query filters on it. */
  @Prop({ type: String, required: true, index: true })
  ownerId: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 200 })
  title: string;

  @Prop({ type: String, default: '', maxlength: 20000 })
  content: string;

  /** Sticky-note colour; one of NOTE_COLORS. */
  @Prop({ type: String, enum: NOTE_COLORS, default: DEFAULT_NOTE_COLOR })
  color: NoteColor;

  /** Pinned notes are shown in their own section above the others. */
  @Prop({ type: Boolean, default: false })
  pinned: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export type NoteDocument = HydratedDocument<Note>;

export const NoteSchema = SchemaFactory.createForClass(Note);
