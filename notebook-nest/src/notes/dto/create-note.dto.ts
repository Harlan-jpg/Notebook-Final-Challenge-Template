import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';
import { NOTE_COLORS, type NoteColor } from '../note-colors.js';

export const TITLE_MAX_LENGTH = 200;
export const CONTENT_MAX_LENGTH = 20000;

/**
 * Like @IsOptionalNotNull(), but only for a field that is left out: an explicit null
 * is still validated, and rejected, so it can never be saved over a value.
 */
export const IsOptionalNotNull = () => ValidateIf((_object, value) => value !== undefined);

/** Trims surrounding spaces so "   " counts as an empty title. */
export const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Body of POST /notes.
 *
 * There is deliberately no ownerId here: the owner always comes from the
 * verified Firebase token. With `forbidNonWhitelisted` (see main.ts) a request
 * that sends ownerId anyway is rejected with 400.
 */
export class CreateNoteDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'title should not be empty' })
  @MaxLength(TITLE_MAX_LENGTH)
  title: string;

  @IsOptionalNotNull()
  @IsString()
  @MaxLength(CONTENT_MAX_LENGTH)
  content?: string;

  @IsOptionalNotNull()
  @IsIn(NOTE_COLORS, { message: `color must be one of: ${NOTE_COLORS.join(', ')}` })
  color?: NoteColor;

  /** Must be a real JSON true/false; strings such as "true" are rejected. */
  @IsOptionalNotNull()
  @IsBoolean()
  pinned?: boolean;
}
