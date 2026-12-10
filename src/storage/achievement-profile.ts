import { countryCodes } from '../data/demographics';
import type { CountryCode } from '../data/demographics';
import { achievementCatalog, achievementLifeFacts as lifeFacts, achievements, cumulativeAchievements } from '../sim/achievements';
import type { Achievement, AchievementId, AchievementLifeFacts, AchievementRarity, LifeAchievementId } from '../sim/achievements';
import type { LifeSnapshot } from '../sim/life';

export const achievementProfileStore = 'achievement-profile';
export const achievementFactsStore = 'achievement-facts';
export const achievementProfileKey = 'profile';
export const achievementProfileVersion = 1;

export interface AchievementAwardRecord {
  readonly lifeId: string | null;
  readonly lifeName: string | null;
  readonly ageInMonths: number | null;
}

export interface AchievementProfileRecord {
  readonly version: typeof achievementProfileVersion;
  readonly unlocked: Partial<Record<AchievementId, AchievementAwardRecord>>;
}

export interface AchievementProfileResult {
  readonly profile: AchievementProfileRecord;
  readonly newlyUnlocked: readonly Achievement[];
}

export class InvalidAchievementProfileError extends Error {
  constructor(readonly raw: unknown) {
    super('Achievement profile is corrupt');
  }
}

export function emptyAchievementProfile(): AchievementProfileRecord {
  return { version: achievementProfileVersion, unlocked: {} };
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function integer(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function achievementId(value: string): value is AchievementId {
  return achievementCatalog.some((definition) => definition.id === value);
}

function countryCode(value: string): value is CountryCode {
  return countryCodes.includes(value as CountryCode);
}

function lifeAchievementId(value: unknown): value is LifeAchievementId {
  return typeof value === 'string'
    && achievementCatalog.some((definition) => definition.scope === 'life' && definition.id === value);
}

function validAward(value: unknown): value is AchievementAwardRecord {
  return object(value)
    && (value.lifeId === null || (typeof value.lifeId === 'string' && value.lifeId.length > 0 && value.lifeId.length <= 128))
    && (value.lifeName === null || (typeof value.lifeName === 'string' && value.lifeName.length <= 60))
    && (value.ageInMonths === null || integer(value.ageInMonths));
}

export function decodeAchievementProfile(raw: unknown): AchievementProfileRecord {
  if (!object(raw) || raw.version !== achievementProfileVersion || !object(raw.unlocked)) {
    throw new InvalidAchievementProfileError(raw);
  }
  const unlocked: Partial<Record<AchievementId, AchievementAwardRecord>> = {};
  for (const [id, award] of Object.entries(raw.unlocked)) {
    if (!achievementId(id) || !validAward(award)) {
      throw new InvalidAchievementProfileError(raw);
    }
    unlocked[id] = {
      lifeId: award.lifeId,
      lifeName: award.lifeName,
      ageInMonths: award.ageInMonths,
    };
  }
  return { version: achievementProfileVersion, unlocked };
}

export function decodeAchievementLifeFacts(raw: unknown): AchievementLifeFacts {
  if (!object(raw)
    || typeof raw.lifeId !== 'string' || raw.lifeId.length === 0 || raw.lifeId.length > 128
    || typeof raw.lifeName !== 'string' || raw.lifeName.length > 60
    || !integer(raw.ageInMonths)
    || typeof raw.birthCountry !== 'string' || !countryCode(raw.birthCountry)
    || typeof raw.reachedAdult !== 'boolean'
    || typeof raw.higherEducation !== 'boolean'
    || typeof raw.trustedRelationship !== 'boolean'
    || !Array.isArray(raw.lifeAchievements)
    || !raw.lifeAchievements.every(lifeAchievementId)
    || new Set(raw.lifeAchievements).size !== raw.lifeAchievements.length) {
    throw new InvalidAchievementProfileError(raw);
  }
  return {
    lifeId: raw.lifeId,
    lifeName: raw.lifeName,
    ageInMonths: raw.ageInMonths,
    birthCountry: raw.birthCountry,
    reachedAdult: raw.reachedAdult,
    higherEducation: raw.higherEducation,
    trustedRelationship: raw.trustedRelationship,
    lifeAchievements: raw.lifeAchievements,
  };
}

export function reconcileAchievementProfile(
  profile: AchievementProfileRecord,
  facts: readonly AchievementLifeFacts[],
  life: LifeSnapshot | null,
  lifeId: string | null,
  notify: boolean,
): AchievementProfileResult {
  const newlyUnlocked: Achievement[] = [];

  function grant(id: AchievementId, context: AchievementLifeFacts | null): void {
    if (profile.unlocked[id]) return;
    const definition = achievementCatalog.find((item) => item.id === id);
    if (!definition) throw new Error(`Unknown achievement: ${id}`);
    profile = {
      ...profile,
      unlocked: {
        ...profile.unlocked,
        [id]: {
          lifeId: context?.lifeId ?? null,
          lifeName: context?.lifeName ?? null,
          ageInMonths: context?.ageInMonths ?? null,
        },
      },
    };
    if (notify) newlyUnlocked.push({ ...definition, unlocked: true });
  }

  grant('first-visit', null);
  const firstFact = facts[0] ?? null;
  if (facts.length > 0) grant('first-life', firstFact);

  const currentFacts = lifeId ? facts.find((fact) => fact.lifeId === lifeId) : undefined;
  if (life && currentFacts) {
    for (const achievement of currentFacts.lifeAchievements) grant(achievement, currentFacts);
  } else if (life && lifeId) {
    for (const achievement of achievements(life)) {
      if (achievement.unlocked) grant(achievement.id, lifeFacts(life, lifeId));
    }
  }

  const context = (lifeId ? facts.find((fact) => fact.lifeId === lifeId) : undefined) ?? firstFact;
  for (const achievement of cumulativeAchievements(facts)) {
    if (achievement.unlocked) grant(achievement.id, context);
  }

  const rarityOrder: Readonly<Record<AchievementRarity, number>> = {
    common: 0,
    rare: 1,
    legendary: 2,
  };
  newlyUnlocked.sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
  return { profile, newlyUnlocked };
}
