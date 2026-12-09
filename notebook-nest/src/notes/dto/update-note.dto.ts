import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { CONTENT_MAX_LENGTH, TITLE_MAX_LENGTH, trim } from './create-note.dto.js';

/** Body of PATCH /notes/:id. Send only the fields that changed. */
export class UpdateNoteDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'title should not be empty' })
  @MaxLength(TITLE_MAX_LENGTH)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(CONTENT_MAX_LENGTH)
  content?: string;
}
