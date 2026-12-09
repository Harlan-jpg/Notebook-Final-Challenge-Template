import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { NOTE_COLORS, type NoteColor } from '../note-colors.js';
import { CONTENT_MAX_LENGTH, IsOptionalNotNull, TITLE_MAX_LENGTH, trim } from './create-note.dto.js';

/**
 * Body of PATCH /notes/:id. Send only the fields that change; the rest of the
 * note is kept. Pin or unpin with { "pinned": true } / { "pinned": false }.
 */
export class UpdateNoteDto {
  @IsOptionalNotNull()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'title should not be empty' })
  @MaxLength(TITLE_MAX_LENGTH)
  title?: string;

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
