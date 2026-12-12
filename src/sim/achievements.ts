import type { CountryCode } from '../data/demographics';
import type { LifeSnapshot } from './life';

export type AchievementRarity = 'common' | 'rare' | 'legendary';
export type AchievementScope = 'profile' | 'life' | 'cumulative';

interface AchievementDefinitionShape {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly rarity: AchievementRarity;
  readonly scope: AchievementScope;
}

export const achievementCatalog = [
  { id: 'first-visit', title: 'Добро пожаловать', description: 'Игрок впервые открыл игровой экран.', rarity: 'common', scope: 'profile' },
  { id: 'first-life', title: 'Новая жизнь', description: 'Сохранена первая начатая жизнь.', rarity: 'common', scope: 'profile' },
  { id: 'first-decision', title: 'Своё решение', description: 'Сохранён первый самостоятельный выбор героя в четыре года.', rarity: 'common', scope: 'life' },
  { id: 'family-reading', title: 'Семейный вечер', description: 'В первом самостоятельном решении выбрано совместное чтение с родными.', rarity: 'common', scope: 'life' },
  { id: 'childhood-friend', title: 'Первый друг', description: 'В состоянии героя появилась связь, соответствующая другу детства.', rarity: 'common', scope: 'life' },
  { id: 'grown', title: 'Первый шаг во взрослую жизнь', description: 'Прожито не менее 18 лет.', rarity: 'common', scope: 'life' },
  { id: 'educated', title: 'Путь знаний', description: 'Получено высшее образование.', rarity: 'rare', scope: 'life' },
  { id: 'career', title: 'Профессиональный рост', description: 'Выбрана карьера и достигнут уровень специалиста.', rarity: 'rare', scope: 'life' },
  { id: 'traveler', title: 'Новая родина', description: 'Совершён переезд в другую страну.', rarity: 'rare', scope: 'life' },
  { id: 'connected', title: 'Надёжный круг', description: 'У одного из близких доверие достигло 80.', rarity: 'rare', scope: 'life' },
  { id: 'resilient', title: 'Через трудности', description: 'Разрешены две кризисные ситуации, либо разрешена одна и в хронике зафиксирована потеря родителя, брата или сестры.', rarity: 'rare', scope: 'life' },
  { id: 'mentor', title: 'Передать опыт', description: 'Начат жизненный проект либо в хронике зафиксировано действие наставничества.', rarity: 'rare', scope: 'life' },
  { id: 'long-life', title: 'Долгая дорога', description: 'Прожито 65 лет.', rarity: 'rare', scope: 'life' },
  { id: 'centenary', title: 'Целый век', description: 'Герой достиг 100 лет.', rarity: 'legendary', scope: 'life' },
  { id: 'three-lives', title: 'Три истории', description: 'Начаты три жизни.', rarity: 'common', scope: 'cumulative' },
  { id: 'three-birth-countries', title: 'Три разных начала', description: 'Герои родились в трёх разных странах.', rarity: 'rare', scope: 'cumulative' },
  { id: 'ten-birth-countries', title: 'Десять разных начал', description: 'Герои родились в десяти разных странах.', rarity: 'legendary', scope: 'cumulative' },
  { id: 'five-adult-lives', title: 'Пять взрослых историй', description: 'Пять разных героев достигли 18 лет.', rarity: 'legendary', scope: 'cumulative' },
  { id: 'three-knowledge-paths', title: 'Три пути к знаниям', description: 'Три разных героя получили высшее образование.', rarity: 'rare', scope: 'cumulative' },
  { id: 'five-stories-of-trust', title: 'Пять историй доверия', description: 'Пять разных героев достигли доверия 80 хотя бы с одним близким.', rarity: 'legendary', scope: 'cumulative' },
] as const satisfies readonly AchievementDefinitionShape[];

export type AchievementDefinition = (typeof achievementCatalog)[number];
export type AchievementId = AchievementDefinition['id'];
export type LifeAchievementId = Extract<AchievementDefinition, { scope: 'life' }>['id'];
export type CumulativeAchievementId = Extract<AchievementDefinition, { scope: 'cumulative' }>['id'];

export type Achievement = AchievementDefinition & {
  readonly unlocked: boolean;
  readonly progress?: {
    readonly current: number;
    readonly target: number;
  };
};
export type LifeAchievement = Extract<AchievementDefinition, { scope: 'life' }> & {
  readonly unlocked: boolean;
};

export interface AchievementLifeFacts {
  readonly lifeId: string;
  readonly lifeName: string;
  readonly ageInMonths: number;
  readonly birthCountry: CountryCode;
  readonly reachedAdult: boolean;
  readonly higherEducation: boolean;
  readonly trustedRelationship: boolean;
  readonly lifeAchievements: readonly LifeAchievementId[];
}

function isLifeAchievementUnlocked(id: LifeAchievementId, life: LifeSnapshot): boolean {
  const childhoodChoice = life.chronicle.find((event) => event.type === 'childhood-choice');
  const familyLosses = life.chronicle.filter((event) =>
    event.type === 'sibling-death' || event.type === 'parent-death').length;
  const resolvedCrises = life.chronicle.filter((event) =>
    event.type === 'crisis' && event.choice !== undefined).length;

  switch (id) {
    case 'first-decision': return childhoodChoice !== undefined;
    case 'family-reading': return childhoodChoice?.choice === 'read-with-caregiver';
    case 'childhood-friend': return life.relationships.some((person) => person.id === 'friend');
    case 'grown': return life.ageInMonths >= 18 * 12;
    case 'educated': return life.development.education === 'higher';
    case 'career': return life.development.employment === 'specialist' && life.development.career !== null;
    case 'traveler': return life.chronicle.some((event) =>
      event.type === 'action' && event.action.id === 'move' && event.succeeded);
    case 'connected': return life.relationships.some((person) => person.trust >= 80);
    case 'resilient': return resolvedCrises >= 2 || (familyLosses > 0 && resolvedCrises >= 1);
    case 'mentor': return life.development.project !== null
      || life.chronicle.some((event) => event.type === 'action' && event.action.id === 'mentor');
    case 'long-life': return life.ageInMonths >= 65 * 12;
    case 'centenary': return life.ageInMonths >= 100 * 12;
  }
}

export function achievements(
  life: LifeSnapshot,
  recordedAchievements: readonly LifeAchievementId[] = [],
): readonly LifeAchievement[] {
  const recorded = new Set(recordedAchievements);
  return achievementCatalog.flatMap((definition) => {
    if (definition.scope !== 'life') return [];
    return [{
      ...definition,
      unlocked: recorded.has(definition.id) || isLifeAchievementUnlocked(definition.id, life),
    }];
  });
}

export function achievementLifeFacts(life: LifeSnapshot, lifeId: string): AchievementLifeFacts {
  return {
    lifeId,
    lifeName: life.birth.name,
    ageInMonths: life.ageInMonths,
    birthCountry: life.birth.countryOfBirth,
    reachedAdult: life.ageInMonths >= 18 * 12,
    higherEducation: life.development.education === 'higher',
    trustedRelationship: life.relationships.some((person) => person.trust >= 80),
    lifeAchievements: achievements(life)
      .filter((achievement) => achievement.unlocked)
      .map((achievement) => achievement.id),
  };
}

const cumulativeTargets: Readonly<Record<CumulativeAchievementId, number>> = {
  'three-lives': 3,
  'three-birth-countries': 3,
  'ten-birth-countries': 10,
  'five-adult-lives': 5,
  'three-knowledge-paths': 3,
  'five-stories-of-trust': 5,
};

export function cumulativeAchievements(facts: readonly AchievementLifeFacts[]): readonly Achievement[] {
  const uniqueFacts = [...new Map(facts.map((fact) => [fact.lifeId, fact])).values()];
  const countries = new Set(uniqueFacts.map((fact) => fact.birthCountry)).size;
  const progress: Readonly<Record<CumulativeAchievementId, number>> = {
    'three-lives': uniqueFacts.length,
    'three-birth-countries': countries,
    'ten-birth-countries': countries,
    'five-adult-lives': uniqueFacts.filter((fact) => fact.reachedAdult).length,
    'three-knowledge-paths': uniqueFacts.filter((fact) => fact.higherEducation).length,
    'five-stories-of-trust': uniqueFacts.filter((fact) => fact.trustedRelationship).length,
  };

  return achievementCatalog.flatMap((definition) => {
    if (definition.scope !== 'cumulative') return [];
    const current = Math.min(progress[definition.id], cumulativeTargets[definition.id]);
    return [{
      ...definition,
      unlocked: current >= cumulativeTargets[definition.id],
      progress: { current, target: cumulativeTargets[definition.id] },
    }];
  });
}
