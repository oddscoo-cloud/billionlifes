import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLife } from './sim/birth';
import { startLife } from './sim/life';

const posthogMock = vi.hoisted(() => ({
  capture: vi.fn(),
  init: vi.fn(),
}));

vi.mock('posthog-js', () => ({
  default: posthogMock,
}));

async function loadAnalytics() {
  vi.resetModules();
  return import('./analytics');
}

describe('PostHog analytics', () => {
  beforeEach(() => {
    posthogMock.init.mockReset();
    posthogMock.capture.mockReset();
    vi.stubGlobal('navigator', {});
    vi.stubGlobal('window', {});
    vi.stubEnv('MODE', 'development');
    vi.stubEnv('VITE_POSTHOG_KEY', '');
    vi.stubEnv('VITE_POSTHOG_HOST', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('does nothing without a project token', async () => {
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    analytics.track('game_opened');

    expect(posthogMock.init).not.toHaveBeenCalled();
    expect(posthogMock.capture).not.toHaveBeenCalled();
  });

  it('sends only explicit events with privacy settings enabled', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    vi.stubEnv('VITE_POSTHOG_HOST', 'https://us.i.posthog.com');
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    analytics.initializeAnalytics();

    expect(posthogMock.init).toHaveBeenCalledOnce();
    expect(posthogMock.init).toHaveBeenCalledWith('phc_test', expect.objectContaining({
      api_host: 'https://us.i.posthog.com',
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      person_profiles: 'never',
      respect_dnt: true,
    }));

    const active = startLife(createLife({ name: 'Test', sex: 'female', seed: 42 }));
    analytics.track('game_opened');
    analytics.trackSavedLifeChange(null, active, true, false);
    analytics.trackSavedLifeChange(
      { ...active, status: { type: 'decision', decision: 'mental-health' } },
      active,
      false,
      true,
    );
    analytics.trackSavedLifeChange(active, { ...active, status: { type: 'dead' } }, false, false);

    expect(posthogMock.capture.mock.calls).toEqual([
      ['game_opened'],
      ['life_started'],
      ['decision_made'],
      ['life_completed'],
    ]);
  });

  it('does not count a diary or other non-decision save as a choice', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    const active = startLife(createLife({ name: 'Test', sex: 'female', seed: 42 }));
    const paused = { ...active, status: { type: 'decision', decision: 'mental-health' } } as const;
    analytics.trackSavedLifeChange(paused, { ...paused, diary: [] }, false, false);

    expect(posthogMock.capture).not.toHaveBeenCalled();
  });

  it('filters automatic SDK events', async () => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    const config = posthogMock.init.mock.calls[0]?.[1];
    expect(config).toBeDefined();
    const automatic = { event: '$exception' };
    const explicit = { event: 'game_opened' };
    expect(config.before_send(automatic)).toBeNull();
    expect(config.before_send(explicit)).toBe(explicit);
  });

  it('does not initialize or capture events in the CrazyGames build', async () => {
    vi.stubEnv('MODE', 'crazygames');
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    analytics.track('game_opened');

    expect(posthogMock.init).not.toHaveBeenCalled();
    expect(posthogMock.capture).not.toHaveBeenCalled();
  });

  it.each([
    ['doNotTrack', '1'],
    ['msDoNotTrack', '1'],
    ['globalPrivacyControl', true],
  ])('does not initialize when %s is enabled', async (signal, value) => {
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test');
    vi.stubGlobal('navigator', { [signal]: value });
    const analytics = await loadAnalytics();
    analytics.initializeAnalytics();
    analytics.track('game_opened');

    expect(posthogMock.init).not.toHaveBeenCalled();
    expect(posthogMock.capture).not.toHaveBeenCalled();
  });
});
