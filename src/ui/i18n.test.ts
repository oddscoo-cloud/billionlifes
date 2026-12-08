import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLanguage, localizeText } from './i18n';

describe('interface language', () => {
  let saved: string | null;

  beforeEach(() => {
    saved = null;
    vi.stubGlobal('localStorage', {
      getItem: () => saved,
      setItem: (_key: string, value: string) => { saved = value; },
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('defaults to English and translates common interface copy', () => {
    expect(getLanguage()).toBe('en');
    expect(localizeText('Новая жизнь')).toBe('New life');
  });

  it('keeps an explicitly saved Russian preference', () => {
    saved = 'ru';
    expect(getLanguage()).toBe('ru');
    expect(localizeText('Новая жизнь')).toBe('Новая жизнь');
  });

  it('falls back to English for languages that are not fully supported', () => {
    saved = 'fr';
    expect(getLanguage()).toBe('en');
  });
});
