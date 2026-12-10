import type { LifeSnapshot } from '../sim/life';
import { achievementCatalog, cumulativeAchievements } from '../sim/achievements';
import { achievements } from '../sim/achievements';
import type { Achievement, AchievementLifeFacts, LifeAchievementId } from '../sim/achievements';
import type { AchievementAwardRecord, AchievementProfileRecord } from './achievement-profile';
import type { SaveRecord } from './schema';
import type { SaveStore } from './saves';
import { emptyLifeAlbum } from './life-archive';
import type { ArchivedLifeRecord, LifeAlbumRecord } from './life-archive';

export type AchievementCollectionItem = Achievement & {
  readonly firstUnlock: AchievementAwardRecord | null;
};

type SavedLifeRecord = SaveRecord & { readonly lifeId: string };

export interface LifeArchiveEntry {
  readonly saved: SavedLifeRecord;
  readonly status: 'current' | 'completed' | 'interrupted';
  readonly archivedAt: number | null;
  readonly album: LifeAlbumRecord;
  readonly achievements: readonly LifeAchievementId[];
}

/** The UI reads only the last committed session. */
export class LifeSession {
  private committed: SaveRecord | null = null;
  private profile: AchievementProfileRecord | null = null;
  private facts: readonly AchievementLifeFacts[] = [];
  private archives: readonly ArchivedLifeRecord[] = [];
  private albums = new Map<string, LifeAlbumRecord>();

  constructor(private readonly store: SaveStore) {}

  get current(): SaveRecord | null {
    return this.committed;
  }

  async reload(): Promise<{ readonly newlyUnlocked: readonly Achievement[]; readonly migrationNotice: boolean }> {
    const state = await this.store.load();
    this.committed = state.current;
    this.profile = state.profile;
    this.facts = state.facts;
    this.archives = state.archives;
    this.albums = new Map(state.albums.map((album) => [album.lifeId, album]));
    return { newlyUnlocked: state.newlyUnlocked, migrationNotice: state.migrationNotice };
  }

  async commit(next: LifeSnapshot, newLife = false): Promise<readonly Achievement[]> {
    if (next === this.committed?.life) return [];
    const result = await this.store.write(next, this.committed?.revision ?? null, newLife);
    this.committed = result.current;
    this.profile = result.profile;
    this.facts = result.facts;
    const archivedLife = result.archivedLife;
    if (archivedLife) {
      this.archives = [
        archivedLife,
        ...this.archives.filter((archive) => archive.lifeId !== archivedLife.lifeId),
      ];
    }
    return result.newlyUnlocked;
  }

  achievementCollection(): readonly AchievementCollectionItem[] {
    const unlocked = this.profile?.unlocked ?? {};
    const cumulative = new Map(cumulativeAchievements(this.facts).map((achievement) => [achievement.id, achievement]));
    return achievementCatalog.map((definition) => {
      const state = definition.scope === 'cumulative' ? cumulative.get(definition.id) : undefined;
      return {
        ...definition,
        unlocked: Boolean(unlocked[definition.id]),
        ...(state?.progress ? { progress: state.progress } : {}),
        firstUnlock: unlocked[definition.id] ?? null,
      };
    });
  }

  currentLifeAchievements(): readonly LifeAchievementId[] {
    const current = this.committed;
    if (!current) return [];
    return this.achievementsFor(current.lifeId, current.life);
  }

  archiveEntries(): readonly LifeArchiveEntry[] {
    const current = this.committed;
    const currentLifeId = current?.lifeId;
    const entries: LifeArchiveEntry[] = this.archives.map((archive) => ({
      saved: { ...archive.saved, lifeId: archive.lifeId },
      status: archive.status,
      archivedAt: archive.archivedAt,
      album: this.albumFor(archive.lifeId),
      achievements: this.achievementsFor(archive.lifeId, archive.saved.life),
    }));
    if (!current || !currentLifeId) return entries;
    return [{
      saved: { ...current, lifeId: currentLifeId },
      status: current.life.status.type === 'dead' ? 'completed' : 'current',
      archivedAt: null,
      album: this.albumFor(currentLifeId),
      achievements: this.achievementsFor(currentLifeId, current.life),
    }, ...entries];
  }

  albumFor(lifeId: string): LifeAlbumRecord {
    return this.albums.get(lifeId) ?? emptyLifeAlbum(lifeId);
  }

  async saveAlbum(lifeId: string, eventIndexes: readonly number[]): Promise<void> {
    const album = await this.store.writeAlbum(lifeId, eventIndexes, this.albumFor(lifeId).revision);
    this.albums.set(lifeId, album);
  }

  private achievementsFor(lifeId: string | null, life: LifeSnapshot): readonly LifeAchievementId[] {
    if (lifeId) {
      const recorded = this.facts.find((fact) => fact.lifeId === lifeId)?.lifeAchievements;
      if (recorded) return recorded;
    }
    return achievements(life).filter((achievement) => achievement.unlocked).map(({ id }) => id);
  }
}
