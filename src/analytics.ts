import posthog from 'posthog-js';
import type { LifeSnapshot } from './sim/life';

const gameEvents = ['game_opened', 'life_started', 'decision_made', 'life_completed'] as const;
type GameAnalyticsEvent = typeof gameEvents[number];

let initializationAttempted = false;
let analyticsReady = false;

export function initializeAnalytics(): void {
  if (initializationAttempted) return;
  initializationAttempted = true;
  if (import.meta.env.MODE === 'crazygames') return;

  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key) return;

  const signals: unknown[] = [
    navigator.doNotTrack,
    Reflect.get(navigator, 'msDoNotTrack'),
    Reflect.get(navigator, 'globalPrivacyControl'),
    Reflect.get(window, 'doNotTrack'),
  ];
  if (signals.some((signal) => signal === true || signal === 1 || signal === '1' || signal === 'true' || signal === 'yes')) return;

  try {
    posthog.init(key, {
      api_host: import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com',
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      person_profiles: 'never',
      respect_dnt: true,
      before_send: (event) => gameEvents.some((name) => name === event.event) ? event : null,
    });
    analyticsReady = true;
  } catch (error) {
    console.error('PostHog analytics initialization failed.', error);
  }
}

export function track(event: GameAnalyticsEvent): void {
  if (!analyticsReady) return;

  try {
    posthog.capture(event);
  } catch (error) {
    console.error(`PostHog failed to capture ${event}.`, error);
  }
}

export function trackSavedLifeChange(
  previous: LifeSnapshot | null | undefined,
  next: LifeSnapshot,
  newLife: boolean,
  decisionMade: boolean,
): void {
  if (newLife) track('life_started');
  if (!newLife && decisionMade && previous?.status.type === 'decision') track('decision_made');
  if (!newLife && previous && previous.status.type !== 'dead' && next.status.type === 'dead') {
    track('life_completed');
  }
}
