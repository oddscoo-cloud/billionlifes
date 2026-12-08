import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { worldEvents } from './world-events';
import { worldScene, worldVariantCount } from './world-event-variants';
import type { WorldEventId } from './world-events';
import { loadTranslations, tr } from '../ui/i18n';

describe('world event variants in English', () => {
  beforeEach(async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'en' });
    await loadTranslations('en');
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    await loadTranslations('ru');
  });

  it('localizes every event title and story', () => {
    for (const id of Object.keys(worldEvents) as WorldEventId[]) {
      for (let variant = 1; variant < worldVariantCount(id); variant += 1) {
        const [title, story] = worldScene(id, variant);
        expect(tr(title)).not.toMatch(/[а-яё]/i);
        expect(tr(story)).not.toMatch(/[а-яё]/i);
      }
    }
  });
});
