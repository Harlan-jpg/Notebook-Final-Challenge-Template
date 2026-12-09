import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/authenticated-user.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard.js';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import type { NoteResponse } from './note-response.js';
import { NotesService } from './notes.service.js';

/**
 * REST endpoints for notes. The guard on the class protects every route:
 * no valid Firebase ID token means 401 Unauthorized.
 *
 *   POST   /notes       create a note             201
 *   GET    /notes       list the user's notes     200
 *   GET    /notes/:id   get one note              200
 *   PATCH  /notes/:id   update any of title, content, color, pinned  200
 *                       (pin/unpin: PATCH { "pinned": true | false })
 *   DELETE /notes/:id   delete a note             204
 */
@Controller('notes')
@UseGuards(FirebaseAuthGuard)
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateNoteDto): Promise<NoteResponse> {
    return this.notesService.create(user.uid, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser): Promise<NoteResponse[]> {
    return this.notesService.findAll(user.uid);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<NoteResponse> {
    return this.notesService.findOne(user.uid, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ): Promise<NoteResponse> {
    return this.notesService.update(user.uid, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.notesService.remove(user.uid, id);
  }
}
