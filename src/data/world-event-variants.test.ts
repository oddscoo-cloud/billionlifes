import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { worldEvents } from './world-events';
import { worldScene, worldVariantCount } from './world-event-variants';
import type { WorldEventId } from './world-events';
import { localizeText } from '../ui/i18n';

describe('world event variants in English', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: () => 'en' });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('localizes every event title and story', () => {
    for (const id of Object.keys(worldEvents) as WorldEventId[]) {
      for (let variant = 1; variant < worldVariantCount(id); variant += 1) {
        const [title, story] = worldScene(id, variant);
        expect(localizeText(title)).not.toMatch(/[а-яё]/i);
        expect(localizeText(story)).not.toMatch(/[а-яё]/i);
      }
    }
  });
});
