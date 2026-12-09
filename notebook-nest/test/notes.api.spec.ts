import type { INestApplication } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { configureApp } from '../src/app.setup.js';
import { AuthModule } from '../src/auth/auth.module.js';
import { FirebaseAdminService } from '../src/firebase/firebase-admin.service.js';
import { FirebaseModule } from '../src/firebase/firebase.module.js';
import { Note } from '../src/notes/note.schema.js';
import { NotesController } from '../src/notes/notes.controller.js';
import { NotesService } from '../src/notes/notes.service.js';
import { createFakeNoteModel, type FakeNoteModel } from './fake-note-model.js';

/**
 * Runs the real controller, service, validation and FirebaseAuthGuard over
 * HTTP. Only Firebase token checking and MongoDB are faked:
 * "Bearer token-alice" and "Bearer token-bob" are valid, anything else is not.
 */
const fakeFirebase = {
  verifyIdToken: async (token: string) => {
    const users: Record<string, { uid: string; email: string }> = {
      'token-alice': { uid: 'uid-alice', email: 'alice@example.com' },
      'token-bob': { uid: 'uid-bob', email: 'bob@example.com' },
    };
    const user = users[token];
    if (!user) throw Object.assign(new Error('bad token'), { code: 'auth/argument-error' });
    return user;
  },
};

const alice = { Authorization: 'Bearer token-alice' };
const bob = { Authorization: 'Bearer token-bob' };

describe('Notes API', () => {
  let app: INestApplication;
  const model: FakeNoteModel = createFakeNoteModel();

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [FirebaseModule, AuthModule],
      controllers: [NotesController],
      providers: [
        NotesService,
        { provide: getModelToken(Note.name), useValue: model },
      ],
    })
      .overrideProvider(FirebaseAdminService)
      .useValue(fakeFirebase)
      .compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => {
    // Start every test with an empty "database".
    model.notes.length = 0;
  });

  afterAll(async () => {
    await app.close();
  });

  const createNote = (headers = alice, body: object = { title: 'Hello', content: 'World' }) =>
    request(app.getHttpServer()).post('/notes').set(headers).send(body);

  describe('authentication', () => {
    it('rejects requests without a token with 401', async () => {
      await request(app.getHttpServer()).get('/notes').expect(401);
      await request(app.getHttpServer()).post('/notes').send({ title: 'x' }).expect(401);
    });

    it('rejects an invalid token with 401', async () => {
      await request(app.getHttpServer()).get('/notes').set('Authorization', 'Bearer nope').expect(401);
    });
  });

  describe('CRUD', () => {
    it('creates a note: 201, owned by the signed-in user', async () => {
      const res = await createNote().expect(201);
      expect(res.body).toMatchObject({ title: 'Hello', content: 'World', ownerId: 'uid-alice' });
      expect(res.body.id).toBeTypeOf('string');
    });

    it('lists notes: 200', async () => {
      await createNote();
      const res = await request(app.getHttpServer()).get('/notes').set(alice).expect(200);
      expect(res.body).toHaveLength(1);
    });

    it('gets one note: 200', async () => {
      const { body: note } = await createNote();
      const res = await request(app.getHttpServer()).get(`/notes/${note.id}`).set(alice).expect(200);
      expect(res.body.title).toBe('Hello');
    });

    it('updates a note: 200', async () => {
      const { body: note } = await createNote();
      const res = await request(app.getHttpServer())
        .patch(`/notes/${note.id}`)
        .set(alice)
        .send({ content: 'Updated' })
        .expect(200);
      expect(res.body).toMatchObject({ title: 'Hello', content: 'Updated', color: 'gray', pinned: false });

      const recolored = await request(app.getHttpServer())
        .patch(`/notes/${note.id}`)
        .set(alice)
        .send({ color: 'green' })
        .expect(200);
      expect(recolored.body).toMatchObject({ title: 'Hello', content: 'Updated', color: 'green' });
    });

    it('pins and unpins a note: 200, other fields kept', async () => {
      const { body: note } = await createNote(alice, { title: 'Pin me', content: 'Body', color: 'pink' });
      const server = app.getHttpServer();

      const pinned = await request(server).patch(`/notes/${note.id}`).set(alice).send({ pinned: true }).expect(200);
      expect(pinned.body).toMatchObject({ title: 'Pin me', content: 'Body', color: 'pink', pinned: true });

      const list = await request(server).get('/notes').set(alice).expect(200);
      expect(list.body[0]).toMatchObject({ id: note.id, color: 'pink', pinned: true });

      const unpinned = await request(server).patch(`/notes/${note.id}`).set(alice).send({ pinned: false }).expect(200);
      expect(unpinned.body.pinned).toBe(false);
    });

    it('deletes a note: 204, then 404', async () => {
      const { body: note } = await createNote();
      await request(app.getHttpServer()).delete(`/notes/${note.id}`).set(alice).expect(204);
      await request(app.getHttpServer()).get(`/notes/${note.id}`).set(alice).expect(404);
    });

    it('answers 404 for a note that does not exist', async () => {
      await request(app.getHttpServer())
        .get('/notes/000000000000000000000abc')
        .set(alice)
        .expect(404);
    });
  });

  describe('validation', () => {
    it('rejects a missing or blank title with 400', async () => {
      await createNote(alice, { content: 'no title' }).expect(400);
      await createNote(alice, { title: '   ' }).expect(400);
    });

    it('rejects wrong types with 400', async () => {
      await createNote(alice, { title: 42 }).expect(400);
      const { body: note } = await createNote();
      await request(app.getHttpServer())
        .patch(`/notes/${note.id}`)
        .set(alice)
        .send({ content: ['x'] })
        .expect(400);
    });

    it('creates a note with a color: 201', async () => {
      const res = await createNote(alice, { title: 'Yellow', color: 'yellow' }).expect(201);
      expect(res.body).toMatchObject({ color: 'yellow', pinned: false });
    });

    it('rejects a pinned value that is not a boolean with 400', async () => {
      await createNote(alice, { title: 'Bad pin', pinned: 'yes' }).expect(400);
      const { body: note } = await createNote();
      for (const pinned of ['true', 1, null]) {
        await request(app.getHttpServer())
          .patch(`/notes/${note.id}`)
          .set(alice)
          .send({ pinned })
          .expect(400);
      }
    });

    it('rejects null for any field with 400', async () => {
      const { body: note } = await createNote();
      for (const field of ['title', 'content', 'color', 'pinned']) {
        await request(app.getHttpServer())
          .patch(`/notes/${note.id}`)
          .set(alice)
          .send({ [field]: null })
          .expect(400);
      }
    });

    it('rejects an unknown color with 400', async () => {
      await createNote(alice, { title: 'Rainbow', color: 'purple' }).expect(400);
      await createNote(alice, { title: 'Old white', color: 'white' }).expect(400);
      const { body: note } = await createNote();
      await request(app.getHttpServer())
        .patch(`/notes/${note.id}`)
        .set(alice)
        .send({ color: 'neon' })
        .expect(400);
    });

    it('rejects an ownerId in the body with 400', async () => {
      await createNote(alice, { title: 'Sneaky', ownerId: 'uid-bob' }).expect(400);
    });
  });

  describe("other users' notes", () => {
    it('are not listed', async () => {
      await createNote(bob);
      const res = await request(app.getHttpServer()).get('/notes').set(alice).expect(200);
      expect(res.body).toEqual([]);
    });

    it('cannot be read, updated or deleted (404)', async () => {
      const { body: bobsNote } = await createNote(bob);
      const server = app.getHttpServer();

      await request(server).get(`/notes/${bobsNote.id}`).set(alice).expect(404);
      await request(server).patch(`/notes/${bobsNote.id}`).set(alice).send({ title: 'Mine now' }).expect(404);
      await request(server).patch(`/notes/${bobsNote.id}`).set(alice).send({ pinned: true }).expect(404);
      await request(server).patch(`/notes/${bobsNote.id}`).set(alice).send({ color: 'pink' }).expect(404);
      await request(server).delete(`/notes/${bobsNote.id}`).set(alice).expect(404);

      const res = await request(server).get(`/notes/${bobsNote.id}`).set(bob).expect(200);
      expect(res.body.title).toBe('Hello');
    });
  });
});
