import { afterEach, expect, it, vi } from 'vitest';
import { getLanguage, languages, loadTranslations, tr } from './i18n';

const catalogs = import.meta.glob<Record<string, string>>('./locales/*.json', {
  eager: true, import: 'default',
});
const slots = (text: string) => [...text.matchAll(/\{(\d+)\}/g)].map((match) => match[1]).sort();

afterEach(() => {
  vi.unstubAllGlobals();
  return loadTranslations('ru');
});

it('defaults to English when no language preference is saved', () => {
  vi.stubGlobal('localStorage', { getItem: () => null });
  expect(getLanguage()).toBe('en');
});

it('provides the same messages and template slots in every translated locale', () => {
  const english = catalogs['./locales/en.json']!;
  const messages = Object.keys(english).sort();
  for (const [code] of languages) {
    if (code === 'ru') continue;
    const catalog = catalogs[`./locales/${code}.json`]!;
    expect(Object.keys(catalog).sort()).toEqual(messages);
    const broken = messages.filter((key) =>
      !catalog[key]?.trim() || slots(catalog[key]!).join() !== slots(key).join());
    expect(broken, code).toEqual([]);
  }
});

it('translates templates while preserving user-entered text verbatim', async () => {
  await loadTranslations('en');
  const name = 'Мария {1}';
  expect(tr('Задержка автохода')).toBe('Autoplay delay');
  expect(tr('Добро пожаловать')).toBe('Welcome');
  expect(tr('Мои жизни')).toBe('My lives');
  expect(tr('Разрешены две кризисные ситуации, либо разрешена одна и в хронике зафиксирована потеря родителя, брата или сестры.'))
    .toContain('Resolved two crises');
  expect(tr('Начат жизненный проект либо в хронике зафиксировано действие наставничества.'))
    .toContain('Started a life project');
  expect(tr`Заменить сохранённую жизнь героя «${name}»`).toContain(name);
  await loadTranslations('ru');
  expect(tr('Задержка автохода')).toBe('Задержка автохода');
});
