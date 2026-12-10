import { achievementLifeFacts, achievements } from '../sim/achievements';
import type { Achievement, AchievementDefinition, AchievementLifeFacts, AchievementRarity } from '../sim/achievements';
import type { LifeSnapshot } from '../sim/life';
import {
  achievementFactsStore,
  achievementProfileKey,
  achievementProfileStore,
  decodeAchievementLifeFacts,
  decodeAchievementProfile,
  emptyAchievementProfile,
  reconcileAchievementProfile,
} from './achievement-profile';
import type { AchievementProfileRecord } from './achievement-profile';
import { decodeSave, schemaVersion } from './schema';
import type { SaveRecord } from './schema';

const storeName = 'lives';
const saveKey = 'current';
export const saveDatabaseVersion = 2;

const transactionStores = [storeName, achievementProfileStore, achievementFactsStore] as const;

export class SaveConflictError extends Error {
  constructor() {
    super('Save revision changed');
  }
}

export interface SaveLoadResult {
  readonly current: SaveRecord | null;
  readonly profile: AchievementProfileRecord;
  readonly facts: readonly AchievementLifeFacts[];
  readonly newlyUnlocked: readonly Achievement[];
  readonly migrationNotice: boolean;
}

export interface SaveWriteResult {
  readonly current: SaveRecord;
  readonly profile: AchievementProfileRecord;
  readonly facts: readonly AchievementLifeFacts[];
  readonly newlyUnlocked: readonly Achievement[];
}

function newLifeId(): string {
  return crypto.randomUUID();
}

function decodeFacts(rawFacts: readonly unknown[]): Map<string, AchievementLifeFacts> {
  const facts = new Map<string, AchievementLifeFacts>();
  for (const raw of rawFacts) {
    const fact = decodeAchievementLifeFacts(raw);
    facts.set(fact.lifeId, fact);
  }
  return facts;
}

function mergeLifeFacts(
  previous: AchievementLifeFacts | undefined,
  current: AchievementLifeFacts,
): AchievementLifeFacts {
  if (!previous) return current;
  return {
    ...current,
    ageInMonths: Math.max(previous.ageInMonths, current.ageInMonths),
    reachedAdult: previous.reachedAdult || current.reachedAdult,
    higherEducation: previous.higherEducation || current.higherEducation,
    trustedRelationship: previous.trustedRelationship || current.trustedRelationship,
    lifeAchievements: [...new Set([...previous.lifeAchievements, ...current.lifeAchievements])],
  };
}

function orderedAchievements(achievementsToOrder: readonly Achievement[]): readonly Achievement[] {
  const rarityOrder: Readonly<Record<AchievementRarity, number>> = {
    common: 0,
    rare: 1,
    legendary: 2,
  };
  return [...achievementsToOrder].sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
}

function asNotifications(definitions: readonly AchievementDefinition[]): readonly Achievement[] {
  return definitions.map((definition) => ({ ...definition, unlocked: true }));
}

export class SaveStore {
  constructor(private readonly database: IDBDatabase) {}

  close(): void {
    this.database.close();
  }

  async read(): Promise<SaveRecord | null> {
    return (await this.load()).current;
  }

  load(): Promise<SaveLoadResult> {
    return this.transaction('readwrite', (tx, done) => {
      const currentStore = tx.objectStore(storeName);
      const profileStore = tx.objectStore(achievementProfileStore);
      const factsStore = tx.objectStore(achievementFactsStore);
      const currentRequest = currentStore.get(saveKey);
      const profileRequest = profileStore.get(achievementProfileKey);
      const factsRequest = factsStore.getAll();
      let pending = 3;
      let currentRaw: unknown;
      let profileRaw: unknown;
      let factsRaw: unknown[] = [];

      const finish = () => {
        pending -= 1;
        if (pending !== 0) return;
        done(() => {
          let current = currentRaw === undefined ? null : decodeSave(currentRaw);
          const factMap = decodeFacts(factsRaw);
          if (current) {
            const lifeId = current.lifeId ?? newLifeId();
            if (!current.lifeId) {
              current = { ...current, lifeId };
              currentStore.put(current, saveKey);
            }
            const fact = mergeLifeFacts(factMap.get(lifeId), achievementLifeFacts(current.life, lifeId));
            factMap.set(fact.lifeId, fact);
            factsStore.put(fact, fact.lifeId);
          }

          const profileMissing = profileRaw === undefined;
          let profile = profileMissing ? emptyAchievementProfile() : decodeAchievementProfile(profileRaw);
          const migrationNotice = profileMissing && current !== null;
          let newlyUnlocked: readonly Achievement[] = [];

          if (profileMissing && current) {
            profile = reconcileAchievementProfile(
              profile, [...factMap.values()], current.life, current.lifeId, false,
            ).profile;
          } else if (profileMissing) {
            const firstVisit = reconcileAchievementProfile(profile, [], null, null, true);
            profile = firstVisit.profile;
            newlyUnlocked = firstVisit.newlyUnlocked;
          }

          const reconciled = reconcileAchievementProfile(
            profile,
            [...factMap.values()],
            current?.life ?? null,
            current?.lifeId ?? null,
            !migrationNotice,
          );
          profileStore.put(reconciled.profile, achievementProfileKey);
          newlyUnlocked = orderedAchievements([...newlyUnlocked, ...reconciled.newlyUnlocked]);
          return {
            current,
            profile: reconciled.profile,
            facts: [...factMap.values()],
            newlyUnlocked,
            migrationNotice,
          };
        });
      };

      currentRequest.onsuccess = () => { currentRaw = currentRequest.result; finish(); };
      profileRequest.onsuccess = () => { profileRaw = profileRequest.result; finish(); };
      factsRequest.onsuccess = () => { factsRaw = factsRequest.result; finish(); };
    });
  }

  write(life: LifeSnapshot, expectedRevision: number | null, newLife = false): Promise<SaveWriteResult> {
    return this.transaction('readwrite', (tx, done) => {
      const currentStore = tx.objectStore(storeName);
      const profileStore = tx.objectStore(achievementProfileStore);
      const factsStore = tx.objectStore(achievementFactsStore);
      const currentRequest = currentStore.get(saveKey);
      const profileRequest = profileStore.get(achievementProfileKey);
      const factsRequest = factsStore.getAll();
      let pending = 3;
      let currentRaw: unknown;
      let profileRaw: unknown;
      let factsRaw: unknown[] = [];

      const finish = () => {
        pending -= 1;
        if (pending !== 0) return;
        done(() => {
          const previous = currentRaw === undefined ? null : decodeSave(currentRaw);
          if ((previous?.revision ?? null) !== expectedRevision) throw new SaveConflictError();

          const factMap = decodeFacts(factsRaw);
          let profile = profileRaw === undefined ? emptyAchievementProfile() : decodeAchievementProfile(profileRaw);
          const newlyUnlocked: Achievement[] = [];
          let previousLifeId: string | null = null;
          let previousFact: AchievementLifeFacts | null = null;

          if (previous) {
            previousLifeId = previous.lifeId ?? newLifeId();
            previousFact = mergeLifeFacts(
              factMap.get(previousLifeId),
              achievementLifeFacts(previous.life, previousLifeId),
            );
            factMap.set(previousLifeId, previousFact);
          }

          if (profileRaw === undefined && previous && previousLifeId) {
            profile = reconcileAchievementProfile(
              profile, [...factMap.values()], previous.life, previousLifeId, false,
            ).profile;
          } else if (profileRaw === undefined) {
            const firstVisit = reconcileAchievementProfile(profile, [], null, null, true);
            profile = firstVisit.profile;
            newlyUnlocked.push(...firstVisit.newlyUnlocked);
          }

          const lifeId = !newLife && previousLifeId ? previousLifeId : newLifeId();
          const record = decodeSave({
            schemaVersion,
            revision: (previous?.revision ?? 0) + 1,
            lifeId,
            life,
          });
          const fact = mergeLifeFacts(factMap.get(lifeId), achievementLifeFacts(life, lifeId));
          factMap.set(fact.lifeId, fact);
          const reconciled = reconcileAchievementProfile(
            profile, [...factMap.values()], life, lifeId, true,
          );

          currentStore.put(record, saveKey);
          if (previousFact && previousLifeId && previousLifeId !== lifeId) {
            factsStore.put(previousFact, previousLifeId);
          }
          factsStore.put(fact, fact.lifeId);
          profileStore.put(reconciled.profile, achievementProfileKey);

          newlyUnlocked.push(...reconciled.newlyUnlocked);
          return {
            current: record,
            profile: reconciled.profile,
            facts: [...factMap.values()],
            newlyUnlocked: orderedAchievements(newlyUnlocked),
          };
        });
      };

      currentRequest.onsuccess = () => { currentRaw = currentRequest.result; finish(); };
      profileRequest.onsuccess = () => { profileRaw = profileRequest.result; finish(); };
      factsRequest.onsuccess = () => { factsRaw = factsRequest.result; finish(); };
    });
  }

  private transaction<T>(
    mode: IDBTransactionMode,
    run: (transaction: IDBTransaction, done: (read: () => T) => void) => void,
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      const transaction = this.database.transaction([...transactionStores], mode);
      let result: T;
      let hasResult = false;
      let failure: unknown;
      transaction.oncomplete = () => {
        if (hasResult) resolve(result);
        else reject(new Error('IndexedDB transaction completed without a result'));
      };
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('IndexedDB transaction aborted'));

      const done = (read: () => T) => {
        try {
          result = read();
          hasResult = true;
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };

      try {
        run(transaction, done);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    });
  }
}

export function openSaves(factory = indexedDB, name = 'billionlifes'): Promise<SaveStore> {
  return new Promise((resolve, reject) => {
    const request = factory.open(name, saveDatabaseVersion);
    let blocked = false;
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(storeName)) database.createObjectStore(storeName);
      if (!database.objectStoreNames.contains(achievementProfileStore)) database.createObjectStore(achievementProfileStore);
      if (!database.objectStoreNames.contains(achievementFactsStore)) database.createObjectStore(achievementFactsStore);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('IndexedDB upgrade blocked'));
    };
    request.onsuccess = () => {
      const database = request.result;
      if (blocked) {
        database.close();
        return;
      }
      database.onversionchange = () => database.close();
      resolve(new SaveStore(database));
    };
  });
}
