import type { LifeSnapshot } from '../sim/life';
import { achievementCatalog, cumulativeAchievements } from '../sim/achievements';
import { achievements } from '../sim/achievements';
import type { Achievement, AchievementLifeFacts, LifeAchievementId } from '../sim/achievements';
import type { AchievementAwardRecord, AchievementProfileRecord } from './achievement-profile';
import type { SaveRecord } from './schema';
import type { SaveStore } from './saves';

export type AchievementCollectionItem = Achievement & {
  readonly firstUnlock: AchievementAwardRecord | null;
};

/** The UI reads only the last committed session. */
export class LifeSession {
  private committed: SaveRecord | null = null;
  private profile: AchievementProfileRecord | null = null;
  private facts: readonly AchievementLifeFacts[] = [];

  constructor(private readonly store: SaveStore) {}

  get current(): SaveRecord | null {
    return this.committed;
  }

  async reload(): Promise<{ readonly newlyUnlocked: readonly Achievement[]; readonly migrationNotice: boolean }> {
    const state = await this.store.load();
    this.committed = state.current;
    this.profile = state.profile;
    this.facts = state.facts;
    return { newlyUnlocked: state.newlyUnlocked, migrationNotice: state.migrationNotice };
  }

  async commit(next: LifeSnapshot, newLife = false): Promise<readonly Achievement[]> {
    if (next === this.committed?.life) return [];
    const result = await this.store.write(next, this.committed?.revision ?? null, newLife);
    this.committed = result.current;
    this.profile = result.profile;
    this.facts = result.facts;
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
    return this.facts.find((fact) => fact.lifeId === current.lifeId)?.lifeAchievements
      ?? achievements(current.life).filter((achievement) => achievement.unlocked).map(({ id }) => id);
  }
}
