import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { DEFAULT_NOTE_COLOR } from './note-colors.js';
import { Note } from './note.schema.js';
import { toNoteResponse, type NoteResponse, type StoredNote } from './note-response.js';

/** A MongoDB ObjectId is 24 hex characters. */
const OBJECT_ID = /^[a-f\d]{24}$/i;

/**
 * All note reads and writes go through here, and every query is filtered by
 * the owner's Firebase UID. A note that belongs to someone else is therefore
 * never found, and the API answers 404 Not Found (it does not reveal that the
 * note exists).
 */
@Injectable()
export class NotesService {
  constructor(@InjectModel(Note.name) private readonly noteModel: Model<Note>) {}

  async create(ownerId: string, dto: CreateNoteDto): Promise<NoteResponse> {
    const note = await this.noteModel.create({
      ownerId,
      title: dto.title,
      content: dto.content ?? '',
      color: dto.color ?? DEFAULT_NOTE_COLOR,
      pinned: dto.pinned ?? false,
    });
    return toNoteResponse(note.toObject() as StoredNote);
  }

  /** The user's notes, most recently edited first. */
  async findAll(ownerId: string): Promise<NoteResponse[]> {
    const notes = await this.noteModel
      .find({ ownerId })
      .sort({ updatedAt: -1 })
      .lean<StoredNote[]>()
      .exec();
    return notes.map(toNoteResponse);
  }

  async findOne(ownerId: string, id: string): Promise<NoteResponse> {
    const note = await this.noteModel
      .findOne(this.ownedNote(ownerId, id))
      .lean<StoredNote>()
      .exec();
    if (!note) throw this.notFound(id);
    return toNoteResponse(note);
  }

  async update(ownerId: string, id: string, dto: UpdateNoteDto): Promise<NoteResponse> {
    // Copy only the fields that were sent, so a missing field is left alone.
    const changes: Partial<Pick<Note, 'title' | 'content' | 'color' | 'pinned'>> = {};
    if (dto.title !== undefined) changes.title = dto.title;
    if (dto.content !== undefined) changes.content = dto.content;
    if (dto.color !== undefined) changes.color = dto.color;
    if (dto.pinned !== undefined) changes.pinned = dto.pinned;

    const note = await this.noteModel
      .findOneAndUpdate(
        this.ownedNote(ownerId, id),
        { $set: changes },
        { returnDocument: 'after', runValidators: true },
      )
      .lean<StoredNote>()
      .exec();
    if (!note) throw this.notFound(id);
    return toNoteResponse(note);
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const result = await this.noteModel.deleteOne(this.ownedNote(ownerId, id)).exec();
    if (result.deletedCount === 0) throw this.notFound(id);
  }

  /** Query filter matching note `id` only when `ownerId` owns it. */
  private ownedNote(ownerId: string, id: string) {
    // A malformed id can never match a note, so answer 404 straight away
    // instead of letting Mongoose throw a CastError (which would be a 500).
    if (!OBJECT_ID.test(id)) throw this.notFound(id);
    return { _id: id, ownerId };
  }

  private notFound(id: string) {
    return new NotFoundException(`Note ${id} not found`);
  }
}
