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

  it('defaults content to empty, color to gray and pinned to false', async () => {
    const note = await service.create(ALICE, { title: 'Title only' });
    expect(note.content).toBe('');
    expect(note.color).toBe('gray');
    expect(note.pinned).toBe(false);
  });

  it('creates a note with a chosen color and pinned', async () => {
    const note = await service.create(ALICE, { title: 'Sticky', color: 'yellow', pinned: true });
    expect(note).toMatchObject({ color: 'yellow', pinned: true });
  });

  it('pins and unpins without touching other fields', async () => {
    const created = await service.create(ALICE, { title: 'Keep', content: 'Me', color: 'blue' });

    const pinned = await service.update(ALICE, created.id, { pinned: true });
    expect(pinned).toMatchObject({ title: 'Keep', content: 'Me', color: 'blue', pinned: true });

    const unpinned = await service.update(ALICE, created.id, { pinned: false });
    expect(unpinned).toMatchObject({ title: 'Keep', content: 'Me', color: 'blue', pinned: false });
  });

  it('gives Step 3 notes without color/pinned the defaults', async () => {
    const created = await service.create(ALICE, { title: 'Old note' });
    const stored = model.notes[0] as Partial<(typeof model.notes)[number]>;
    delete stored.color;
    delete stored.pinned;

    await expect(service.findOne(ALICE, created.id)).resolves.toMatchObject({
      color: 'gray',
      pinned: false,
    });
  });

  it('stores and updates the color', async () => {
    const created = await service.create(ALICE, { title: 'Sticky', color: 'yellow' });
    expect(created.color).toBe('yellow');

    const updated = await service.update(ALICE, created.id, { color: 'pink' });
    expect(updated).toMatchObject({ title: 'Sticky', color: 'pink', pinned: false });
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

  it("will not pin another user's note", async () => {
    const bobs = await service.create(BOB, { title: 'Private' });

    await expect(service.update(ALICE, bobs.id, { pinned: true })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(model.notes[0].pinned).toBe(false);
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
