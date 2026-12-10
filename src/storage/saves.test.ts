import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { expect, it, vi } from 'vitest';
import { resolveAction } from '../sim/actions';
import { createLife } from '../sim/birth';
import { advanceMonth, startLife } from '../sim/life';
import { drawRandom } from '../sim/random';
import { decodeSave, InvalidSaveError } from './schema';
import { achievementFactsStore, achievementProfileKey, achievementProfileStore } from './achievement-profile';
import { openSaves, SaveConflictError, saveDatabaseVersion } from './saves';
import { AlbumConflictError, InvalidAlbumSelectionError } from './life-archive';
import { LifeSession } from './session';

const newborn = () => startLife(createLife({ name: 'Саша', sex: 'female', seed: 42 }));

it('rejects malformed career and project action records', () => {
  for (const action of [
    { id: 'choose-career' },
    { id: 'start-project' },
  ]) {
    const life = newborn();
    const raw = {
      schemaVersion: 6,
      revision: 1,
      life: {
        ...life,
        chronicle: [...life.chronicle, {
          type: 'action',
          ageInMonths: 20 * 12,
          action,
          succeeded: true,
          chance: 1,
        }],
      },
    };
    expect(() => decodeSave(raw)).toThrow(InvalidSaveError);
  }
});

it('restores a pending decision, the committed result and the exact next random draw', async () => {
  const factory = new IDBFactory();
  const store = await openSaves(factory);
  const paused = advanceMonth({ ...newborn(), ageInMonths: 215, countryOfResidence: 'AU' });
  expect(paused.status.type).toBe('decision');
  const saved = await store.write(paused, null);
  store.close();
  const reopened = await openSaves(factory);
  expect(await reopened.read()).toEqual(saved.current);
  const action = { id: 'apply-university' } as const;
  const before = (await reopened.read())!.life;
  const resolved = resolveAction(before, action);
  await reopened.write(resolved, saved.current.revision);
  reopened.close();

  const restored = await openSaves(factory);
  const result = (await restored.read())!.life;
  expect(result).toEqual(resolved);
  expect(result.randomState).toBe(drawRandom(before.randomState).state);
  expect(advanceMonth(result)).toEqual(advanceMonth(resolved));
  restored.close();
});

it('lets only one concurrent revision commit across separate connections', async () => {
  const factory = new IDBFactory();
  const first = await openSaves(factory);
  const second = await openSaves(factory);
  const original = await first.write(newborn(), null);
  const candidates = [advanceMonth(original.current.life), startLife(createLife({ name: 'Мира', sex: 'female', seed: 77 }))];
  const results = await Promise.allSettled([
    first.write(candidates[0]!, original.current.revision), second.write(candidates[1]!, original.current.revision, true),
  ]);
  const winner = results.find((result) => result.status === 'fulfilled');
  const loser = results.find((result) => result.status === 'rejected');
  expect(loser?.reason).toBeInstanceOf(SaveConflictError);
  expect(await second.read()).toEqual(winner?.value.current);
  expect(winner?.value.current.revision).toBe(2);
  first.close();
  second.close();
});

it('preserves the stored and displayed state after a write error and can retry', async () => {
  const store = await openSaves(new IDBFactory());
  const session = new LifeSession(store);
  await session.reload();
  expect(session.current).toBeNull();
  await session.commit(newborn());
  const previous = session.current!;
  const next = advanceMonth(previous.life);
  const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementationOnce(() => {
    throw new DOMException('Quota exceeded', 'QuotaExceededError');
  });
  try {
    await expect(session.commit(next)).rejects.toMatchObject({ name: 'QuotaExceededError' });
    expect(session.current).toBe(previous);
    expect(await store.read()).toEqual(previous);
    await session.commit(next);
    expect(session.current?.life).toEqual(next);
  } finally {
    put.mockRestore();
    store.close();
  }
});

it.each([
  [{ schemaVersion: 99, revision: 1, life: newborn() }, 'version'],
  [{ schemaVersion: 1, revision: 1, life: { ...newborn(), development: {} } }, 'corrupt'],
  [{ schemaVersion: 1, revision: 1, life: { ...newborn(), demographicsVersion: 'other' } }, 'data'],
] as const)('rejects invalid data and preserves it for recovery (%s)', async (raw, reason) => {
  const factory = new IDBFactory();
  const store = await openSaves(factory);
  await new Promise<void>((resolve, reject) => {
    const request = factory.open('billionlifes', saveDatabaseVersion);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('lives', 'readwrite');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
      tx.objectStore('lives').put(raw, 'current');
    };
  });
  await expect(store.read()).rejects.toBeInstanceOf(InvalidSaveError);
  await expect(store.write(newborn(), 1)).rejects.toMatchObject({ raw, reason });
  await expect(store.read()).rejects.toMatchObject({ raw, reason });
  store.close();
});

it('round-trips a final snapshot without allowing any further time advancement', async () => {
  const life = newborn();
  let randomState = 0;
  while (advanceMonth({ ...life, countryOfResidence: 'NG', randomState }).status.type !== 'dead') {
    randomState += 1;
  }
  const dead = advanceMonth({ ...life, countryOfResidence: 'NG', randomState });
  const store = await openSaves(new IDBFactory());
  const final = await store.write(dead, null);
  expect(decodeSave(final.current)).toEqual(final.current);
  const loaded = (await store.read())!.life;
  expect(advanceMonth(loaded)).toBe(loaded);
  store.close();
});

it('opens a version-one snapshot with an empty diary and commits world events and notes in version five', async () => {
  const factory = new IDBFactory();
  const store = await openSaves(factory);
  const { diary: _diary, parents: _parents, ...oldLife } = newborn();
  await new Promise<void>((resolve, reject) => {
    const request = factory.open('billionlifes', saveDatabaseVersion);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('lives', 'readwrite');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
      tx.objectStore('lives').put({ schemaVersion: 1, revision: 9, life: oldLife }, 'current');
    };
  });
  const restored = await store.read();
  expect(restored).toMatchObject({ schemaVersion: 6, revision: 9, life: newborn() });
  expect(restored?.lifeId).toBeTruthy();
  const life = advanceMonth(restored!.life);
  const noted = { ...life, diary: [{ ageInMonths: life.ageInMonths, text: 'Первый месяц.' }] };
  expect((await store.write(noted, 9)).current).toMatchObject({
    schemaVersion: 6, revision: 10, lifeId: restored!.lifeId, life: noted,
  });
  expect((await store.read())?.life).toEqual(noted);
  store.close();
});

it('registers the first visit once and awards the first life after its first save', async () => {
  const store = await openSaves(new IDBFactory());
  const session = new LifeSession(store);
  const firstLoad = await session.reload();
  expect(firstLoad.newlyUnlocked.map(({ id }) => id)).toEqual(['first-visit']);

  const firstLife = await session.commit(newborn());
  expect(firstLife.map(({ id }) => id)).toContain('first-life');
  expect(firstLife.map(({ id }) => id)).not.toContain('first-visit');

  const secondLoad = await session.reload();
  expect(secondLoad.newlyUnlocked).toEqual([]);
  expect(session.achievementCollection().find(({ id }) => id === 'first-visit')?.unlocked).toBe(true);
  store.close();
});

it('migrates the current legacy save into a profile once without replaying individual awards', async () => {
  const factory = new IDBFactory();
  const initialStore = await openSaves(factory);
  initialStore.close();
  await new Promise<void>((resolve, reject) => {
    const request = factory.open('billionlifes', saveDatabaseVersion);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction('lives', 'readwrite');
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
      transaction.objectStore('lives').put({ schemaVersion: 6, revision: 1, life: newborn() }, 'current');
    };
  });

  const store = await openSaves(factory);
  const migrated = await store.load();
  expect(migrated.migrationNotice).toBe(true);
  expect(migrated.newlyUnlocked).toEqual([]);
  expect(migrated.profile.unlocked['first-visit']).toBeDefined();
  expect(migrated.profile.unlocked['first-life']).toBeDefined();

  const loaded = await store.load();
  expect(loaded.migrationNotice).toBe(false);
  expect(loaded.newlyUnlocked).toEqual([]);
  store.close();
});

it('upgrades an existing IndexedDB version-one database and assigns the legacy life an id', async () => {
  const factory = new IDBFactory();
  const legacyLife = newborn();
  await new Promise<void>((resolve, reject) => {
    const request = factory.open('billionlifes', 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore('lives');
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction('lives', 'readwrite');
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
      transaction.objectStore('lives').put({
        schemaVersion: 6,
        revision: 4,
        life: legacyLife,
      }, 'current');
    };
  });

  const store = await openSaves(factory);
  const migrated = await store.load();
  expect(migrated.migrationNotice).toBe(true);
  expect(migrated.current).toMatchObject({ revision: 4, life: legacyLife });
  expect(migrated.current?.lifeId).toBeTruthy();
  expect(migrated.facts).toHaveLength(1);
  expect(migrated.profile.unlocked['first-life']).toBeDefined();
  expect((await store.load()).migrationNotice).toBe(false);
  store.close();
});

it('adds archive stores to an existing version-two achievement database', async () => {
  const factory = new IDBFactory();
  await new Promise<void>((resolve, reject) => {
    const request = factory.open('billionlifes', 2);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('lives');
      request.result.createObjectStore(achievementProfileStore);
      request.result.createObjectStore(achievementFactsStore);
    };
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction(
        ['lives', achievementProfileStore, achievementFactsStore], 'readwrite',
      );
      transaction.oncomplete = () => { database.close(); resolve(); };
      transaction.onabort = () => { database.close(); reject(transaction.error); };
      transaction.objectStore('lives').put({
        schemaVersion: 6,
        revision: 1,
        lifeId: 'legacy-life',
        life: newborn(),
      }, 'current');
      transaction.objectStore(achievementProfileStore).put({ version: 1, unlocked: {} }, achievementProfileKey);
    };
  });

  const store = await openSaves(factory);
  const upgraded = await store.load();
  expect(upgraded.current?.lifeId).toBe('legacy-life');
  expect(upgraded.archives).toEqual([]);
  expect(upgraded.albums).toEqual([]);
  store.close();
});

it('archives a replaced life atomically and keeps its album moments', async () => {
  const store = await openSaves(new IDBFactory());
  const original = await store.write(newborn(), null);
  const lifeId = original.current.lifeId;
  expect(lifeId).toBeTruthy();
  if (!lifeId) throw new Error('A saved life must have an ID');
  await store.writeAlbum(lifeId, [0], 0);

  const next = startLife(createLife({ name: 'Мира', sex: 'female', seed: 77 }));
  const replaced = await store.write(next, original.current.revision, true);
  expect(replaced.archivedLife).toMatchObject({
    lifeId,
    saved: original.current,
    status: 'interrupted',
  });
  expect(replaced.current.lifeId).not.toBe(lifeId);

  const loaded = await store.load();
  expect(loaded.archives[0]).toMatchObject({
    lifeId,
    saved: original.current,
    status: 'interrupted',
  });
  expect(loaded.albums).toContainEqual({
    version: 1,
    lifeId,
    revision: 1,
    eventIndexes: [0],
  });
  store.close();
});

it('marks a completed life as completed when it is replaced', async () => {
  const store = await openSaves(new IDBFactory());
  const life = newborn();
  const dead = {
    ...life,
    ageInMonths: 1,
    status: { type: 'dead' as const },
    chronicle: [...life.chronicle, { type: 'death' as const, ageInMonths: 1 }],
  };
  const saved = await store.write(dead, null);
  const replaced = await store.write(newborn(), saved.current.revision, true);
  expect(replaced.archivedLife?.status).toBe('completed');
  expect(replaced.archivedLife?.saved.life.status.type).toBe('dead');
  store.close();
});

it('rejects invalid album events and stale album revisions across connections', async () => {
  const factory = new IDBFactory();
  const first = await openSaves(factory);
  const second = await openSaves(factory);
  const saved = await first.write(newborn(), null);
  const lifeId = saved.current.lifeId;
  if (!lifeId) throw new Error('A saved life must have an ID');

  await expect(first.writeAlbum(lifeId, [1], 0)).rejects.toBeInstanceOf(InvalidAlbumSelectionError);
  const results = await Promise.allSettled([
    first.writeAlbum(lifeId, [0], 0),
    second.writeAlbum(lifeId, [], 0),
  ]);
  expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
  expect(results.find((result) => result.status === 'rejected')?.reason).toBeInstanceOf(AlbumConflictError);
  first.close();
  second.close();
});

it('counts distinct saved lives and keeps cumulative progress after replacing the current life', async () => {
  const store = await openSaves(new IDBFactory());
  const session = new LifeSession(store);
  await session.reload();
  await session.commit(newborn());
  await session.commit(advanceMonth(session.current!.life));
  await session.commit(startLife(createLife({ name: 'Мира', sex: 'female', seed: 77 })), true);

  const afterTwoLives = session.achievementCollection().find(({ id }) => id === 'three-lives');
  expect(afterTwoLives).toMatchObject({ unlocked: false, progress: { current: 2, target: 3 } });

  const finalAwards = await session.commit(startLife(createLife({ name: 'Лея', sex: 'female', seed: 99 })), true);
  expect(finalAwards.map(({ id }) => id)).toContain('three-lives');
  expect(session.achievementCollection().find(({ id }) => id === 'three-lives'))
    .toMatchObject({ unlocked: true, progress: { current: 3, target: 3 } });
  store.close();
});

it('keeps a life achievement recorded after its qualifying relationship value later changes', async () => {
  const store = await openSaves(new IDBFactory());
  const session = new LifeSession(store);
  await session.reload();
  const life = newborn();
  const trusted = {
    ...life,
    relationships: life.relationships.map((person) => ({ ...person, trust: 80 })),
  };
  const awards = await session.commit(trusted);
  expect(awards.map(({ id }) => id)).toContain('connected');

  const trustLaterDrops = {
    ...trusted,
    relationships: trusted.relationships.map((person) => ({ ...person, trust: 40 })),
  };
  await session.commit(trustLaterDrops);
  expect(session.currentLifeAchievements()).toContain('connected');
  store.close();
});

it('drops legacy character scores while retaining existing parents and life history', () => {
  const start = newborn();
  const life = {
    ...start,
    ageInMonths: 100,
    parents: [{ role: 'father', ageAtBirth: 360, diedAt: 90 }],
    development: { ...start.development, character: { openness: 100, discipline: 100 } },
  };
  const restored = decodeSave({ schemaVersion: 3, revision: 2, life });
  expect(restored.life.parents).toEqual(life.parents);
  expect(restored.life.chronicle).toEqual(start.chronicle);
  expect(restored.life.development).toEqual(start.development);
});
