import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export const TITLE_MAX_LENGTH = 200;
export const CONTENT_MAX_LENGTH = 20000;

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

  @IsOptional()
  @IsString()
  @MaxLength(CONTENT_MAX_LENGTH)
  content?: string;
}
