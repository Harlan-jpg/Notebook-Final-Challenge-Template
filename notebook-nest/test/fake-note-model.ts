/**
 * A tiny in-memory stand-in for the Mongoose Note model, so the tests run
 * without a database. It supports only the calls NotesService makes.
 */
interface FakeNote {
  _id: string;
  ownerId: string;
  title: string;
  content: string;
  color: string;
  pinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

type Filter = Partial<Pick<FakeNote, '_id' | 'ownerId'>>;

/** Mimics a Mongoose query: chainable sort/lean, then exec(). */
function query<T>(run: () => T) {
  const chain = {
    sort: () => chain,
    lean: () => chain,
    exec: async () => run(),
  };
  return chain;
}

export function createFakeNoteModel() {
  const notes: FakeNote[] = [];
  let clock = Date.parse('2026-01-01T00:00:00.000Z');
  let nextId = 1;
  const tick = () => new Date((clock += 1000));
  const matches = (note: FakeNote, filter: Filter) =>
    Object.entries(filter).every(([key, value]) => note[key as keyof FakeNote] === value);

  return {
    notes,
    async create(data: { ownerId: string; title: string; content: string; color: string; pinned: boolean }) {
      const now = tick();
      const note: FakeNote = {
        _id: (nextId++).toString(16).padStart(24, '0'),
        ...data,
        createdAt: now,
        updatedAt: now,
      };
      notes.push(note);
      return { toObject: () => ({ ...note }) };
    },
    find(filter: Filter) {
      return query(() =>
        notes
          .filter((n) => matches(n, filter))
          .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
          .map((n) => ({ ...n })),
      );
    },
    findOne(filter: Filter) {
      return query(() => {
        const note = notes.find((n) => matches(n, filter));
        return note ? { ...note } : null;
      });
    },
    findOneAndUpdate(filter: Filter, update: { $set: Partial<FakeNote> }) {
      return query(() => {
        const note = notes.find((n) => matches(n, filter));
        if (!note) return null;
        Object.assign(note, update.$set, { updatedAt: tick() });
        return { ...note };
      });
    },
    deleteOne(filter: Filter) {
      return query(() => {
        const index = notes.findIndex((n) => matches(n, filter));
        if (index === -1) return { deletedCount: 0 };
        notes.splice(index, 1);
        return { deletedCount: 1 };
      });
    },
  };
}

export type FakeNoteModel = ReturnType<typeof createFakeNoteModel>;
