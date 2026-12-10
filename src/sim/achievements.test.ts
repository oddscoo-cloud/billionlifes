import { expect, it } from 'vitest';
import { createLife } from './birth';
import { achievements, achievementCatalog, achievementLifeFacts, cumulativeAchievements } from './achievements';
import { resolveChildhoodChoice, startLife } from './life';

const newborn = () => startLife(createLife({ name: 'Саша', sex: 'female', seed: 42 }));

it('defines twenty unique achievements split across profile, life, and cumulative scopes', () => {
  expect(achievementCatalog).toHaveLength(20);
  expect(new Set(achievementCatalog.map(({ id }) => id)).size).toBe(20);
  expect(achievementCatalog.filter(({ scope }) => scope === 'profile')).toHaveLength(2);
  expect(achievementCatalog.filter(({ scope }) => scope === 'life')).toHaveLength(12);
  expect(achievementCatalog.filter(({ scope }) => scope === 'cumulative')).toHaveLength(6);
});

it('uses the saved childhood choice to award the matching life achievements', () => {
  const life = newborn();
  const childhood = { ...life, ageInMonths: 48, status: {
    type: 'decision', decision: 'first-childhood-activity',
  } as const };
  const reading = achievements(resolveChildhoodChoice(childhood, 'read-with-caregiver'));
  const readingById = Object.fromEntries(reading.map(({ id, unlocked }) => [id, unlocked]));
  expect(readingById['first-decision']).toBe(true);
  expect(readingById['family-reading']).toBe(true);
  expect(readingById['childhood-friend']).toBe(false);

  const play = achievements(resolveChildhoodChoice(childhood, 'play-with-peers'));
  const playById = Object.fromEntries(play.map(({ id, unlocked }) => [id, unlocked]));
  expect(playById['first-decision']).toBe(true);
  expect(playById['family-reading']).toBe(false);
  expect(playById['childhood-friend']).toBe(true);

  const missingFriend = { ...resolveChildhoodChoice(childhood, 'play-with-peers'), relationships: childhood.relationships };
  expect(achievements(missingFriend).find(({ id }) => id === 'childhood-friend')?.unlocked).toBe(false);
});

it('requires distinct life IDs for cumulative counts and distinct countries for country achievements', () => {
  const first = achievementLifeFacts(newborn(), 'life-1');
  const second = { ...first, lifeId: 'life-2', birthCountry: 'CA' as const };
  const progress = Object.fromEntries(cumulativeAchievements([first, first, second]).map((entry) => [
    entry.id, { unlocked: entry.unlocked, progress: entry.progress },
  ]));

  expect(progress['three-lives']).toEqual({ unlocked: false, progress: { current: 2, target: 3 } });
  expect(progress['three-birth-countries']).toEqual({ unlocked: false, progress: { current: 2, target: 3 } });
  expect(progress['ten-birth-countries']).toEqual({ unlocked: false, progress: { current: 2, target: 10 } });
});

it('awards cumulative milestones only after distinct lives reach their criteria', () => {
  const facts = [
    { ...achievementLifeFacts(newborn(), 'life-1'), reachedAdult: true, higherEducation: true, trustedRelationship: true },
    { ...achievementLifeFacts(newborn(), 'life-2'), reachedAdult: true, higherEducation: true, trustedRelationship: true },
    { ...achievementLifeFacts(newborn(), 'life-3'), reachedAdult: true, higherEducation: true, trustedRelationship: true },
    { ...achievementLifeFacts(newborn(), 'life-4'), reachedAdult: true, higherEducation: false, trustedRelationship: true },
    { ...achievementLifeFacts(newborn(), 'life-5'), reachedAdult: true, higherEducation: false, trustedRelationship: true },
  ];
  const progress = Object.fromEntries(cumulativeAchievements(facts).map(({ id, unlocked }) => [id, unlocked]));

  expect(progress['three-lives']).toBe(true);
  expect(progress['five-adult-lives']).toBe(true);
  expect(progress['three-knowledge-paths']).toBe(true);
  expect(progress['five-stories-of-trust']).toBe(true);
});
