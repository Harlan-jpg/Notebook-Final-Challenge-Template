import { NotFoundException } from '@nestjs/common';
import type { Model } from 'mongoose';
import { beforeEach, describe, expect, it } from 'vitest';
import { createFakeNoteModel, type FakeNoteModel } from '../../test/fake-note-model.js';
import type { Note } from './note.schema.js';
import { NotesService } from './notes.service.js';

const ALICE = 'uid-alice';
const BOB = 'uid-bob';

describe('NotesService', () => {
  let model: FakeNoteModel;
  let service: NotesService;

  beforeEach(() => {
    model = createFakeNoteModel();
    service = new NotesService(model as unknown as Model<Note>);
  });

  it('creates a note owned by the given user', async () => {
    const note = await service.create(ALICE, { title: 'Groceries', content: 'Milk' });

    expect(note).toMatchObject({ ownerId: ALICE, title: 'Groceries', content: 'Milk' });
    expect(note.id).toMatch(/^[a-f\d]{24}$/);
    expect(note.createdAt).toBe(note.updatedAt);
  });

  it('defaults content to an empty string', async () => {
    const note = await service.create(ALICE, { title: 'Title only' });
    expect(note.content).toBe('');
  });

  it("lists only the user's own notes, newest edit first", async () => {
    const first = await service.create(ALICE, { title: 'First' });
    await service.create(BOB, { title: "Bob's note" });
    const second = await service.create(ALICE, { title: 'Second' });

    const notes = await service.findAll(ALICE);

    expect(notes.map((n) => n.id)).toEqual([second.id, first.id]);
  });

  it('finds a single note by id', async () => {
    const created = await service.create(ALICE, { title: 'Hello' });
    await expect(service.findOne(ALICE, created.id)).resolves.toEqual(created);
  });

  it("will not return another user's note", async () => {
    const bobs = await service.create(BOB, { title: 'Private' });
    await expect(service.findOne(ALICE, bobs.id)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('answers 404 for a malformed id instead of crashing', async () => {
    await expect(service.findOne(ALICE, 'not-an-id')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates only the fields that were sent', async () => {
    const created = await service.create(ALICE, { title: 'Old', content: 'Keep me' });

    const updated = await service.update(ALICE, created.id, { title: 'New' });

    expect(updated).toMatchObject({ title: 'New', content: 'Keep me' });
    expect(updated.updatedAt > created.updatedAt).toBe(true);
  });

  it("will not update another user's note", async () => {
    const bobs = await service.create(BOB, { title: 'Private' });

    await expect(service.update(ALICE, bobs.id, { title: 'Hacked' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(model.notes[0].title).toBe('Private');
  });

  it('deletes a note', async () => {
    const created = await service.create(ALICE, { title: 'Bye' });

    await service.remove(ALICE, created.id);

    await expect(service.findAll(ALICE)).resolves.toEqual([]);
  });

  it("will not delete another user's note", async () => {
    const bobs = await service.create(BOB, { title: 'Private' });

    await expect(service.remove(ALICE, bobs.id)).rejects.toBeInstanceOf(NotFoundException);
    expect(model.notes).toHaveLength(1);
  });
});
