import { readAutoplayDelay, writeAutoplayDelay } from './ui/autoplay-delay';
import type { AutoplayDelay } from './ui/autoplay-delay';
import { addDiaryEntry } from './sim/diary';
import { diary } from './ui/journal';
import { createLife } from './sim/birth';
import type { ActionOption } from './sim/actions';
import type { LifeSnapshot } from './sim/life';
import { advanceAuto, startLife } from './sim/life';
import { InvalidSaveError } from './storage/schema';
import { openSaves, SaveConflictError } from './storage/saves';
import { InvalidLifeAlbumError, InvalidLifeArchiveError } from './storage/life-archive';
import { LifeSession } from './storage/session';
import type { AchievementCollectionItem } from './storage/session';
import { button, el, panel } from './ui/elements';
import { turnFeedback } from './ui/feedback';
import { play } from './ui/play';
import { birthScreen, startScreen } from './ui/start';
import { summary } from './ui/summary';
import { achievementCollection } from './ui/achievement-collection';
import { lifeArchive } from './ui/life-archive';
import './ui/styles.css';
import { tr } from './ui/i18n';
import { setGameplayHelp } from './ui/site-help';
import type { Achievement, AchievementRarity } from './sim/achievements';

let analytics: typeof import('./analytics') | undefined;

const app = document.querySelector<HTMLElement>('#app')!;
const notice = el('div', 'notice');
notice.setAttribute('role', 'status');
app.before(notice);

const achievementToasts = el('div', 'achievement-toasts');
achievementToasts.setAttribute('role', 'status');
achievementToasts.setAttribute('aria-live', 'polite');
achievementToasts.setAttribute('aria-atomic', 'false');
document.body.append(achievementToasts);

interface AchievementToast {
  readonly title: string;
  readonly description: string;
  readonly rarity: AchievementRarity;
}

const toastQueue: AchievementToast[] = [];
let showingToast = false;

function showNextAchievementToast(): void {
  const toast = toastQueue.shift();
  if (!toast) {
    showingToast = false;
    return;
  }
  showingToast = true;
  const rarityLabels: Readonly<Record<AchievementRarity, string>> = {
    common: tr('Обычное'),
    rare: tr('Редкое'),
    legendary: tr('Легендарное'),
  };
  const durations: Readonly<Record<AchievementRarity, number>> = {
    common: 3000,
    rare: 4000,
    legendary: 5000,
  };
  const symbol = toast.rarity === 'legendary' ? '✦' : toast.rarity === 'rare' ? '◆' : '✓';
  const card = el('article', `achievement-toast rarity-${toast.rarity}`,
    el('span', 'achievement-toast-mark', symbol),
    el('div', 'achievement-toast-copy',
      el('p', 'eyebrow', rarityLabels[toast.rarity]),
      el('strong', '', tr(toast.title)),
      el('p', '', tr(toast.description))));
  card.style.setProperty('--toast-duration', `${durations[toast.rarity]}ms`);
  achievementToasts.replaceChildren(card);
  window.setTimeout(() => {
    achievementToasts.replaceChildren();
    showNextAchievementToast();
  }, durations[toast.rarity]);
}

function enqueueAchievementToasts(achievements: readonly Achievement[]): void {
  toastQueue.push(...achievements.map(({ title, description, rarity }) => ({ title, description, rarity })));
  if (!showingToast) showNextAchievementToast();
}

function showAchievementMigrationToast(): void {
  toastQueue.push({
    title: 'Коллекция достижений пополнена',
    description: 'Подтверждённые достижения перенесены из старого сохранения.',
    rarity: 'common',
  });
  if (!showingToast) showNextAchievementToast();
}

const masthead = document.querySelector<HTMLElement>('.masthead');

export async function initialize(): Promise<void> {
  analytics = undefined;
  try {
    const store = await openSaves();
    const session = new LifeSession(store);
    const state = await session.reload();
    if (import.meta.env.MODE !== 'crazygames' && import.meta.env.VITE_POSTHOG_KEY) {
      try {
        analytics = await import('./analytics');
        analytics.initializeAnalytics();
      } catch (error) {
        console.error('Failed to load PostHog analytics.', error);
      }
    }
    mount(session);
    analytics?.track('game_opened');
    if (state.migrationNotice) showAchievementMigrationToast();
    else enqueueAchievementToasts(state.newlyUnlocked);
  } catch (error) {
    let damagedSave: InvalidSaveError | null = null;
    let description: string;
    if (error instanceof InvalidLifeArchiveError) {
      description = tr('Архив жизней повреждён. Обратитесь в поддержку перед очисткой данных браузера.');
    } else if (error instanceof InvalidLifeAlbumError) {
      description = tr('Альбом жизни повреждён. Обратитесь в поддержку перед очисткой данных браузера.');
    } else if (error instanceof InvalidSaveError) {
      damagedSave = error;
      description = {
        corrupt: tr('Сохранение повреждено.'),
        version: tr('Эта версия игры не может открыть сохранение. Попробуйте версию игры, создавшую его.'),
        data: tr('Сохранение использует другой набор демографических данных.'),
      }[error.reason];
    } else {
      description = tr('Хранилище браузера недоступно. Проверьте настройки браузера и повторите попытку.');
    }
    const actions = el('div', 'turns', button(tr('Повторить загрузку'), () => location.reload(), 'primary'));
    if (damagedSave) actions.append(button(tr('Скачать копию сохранения'), () => {
      const seen = new WeakSet<object>();
      const json = JSON.stringify(damagedSave.raw, (_key, value: unknown) => {
        if (typeof value === 'bigint') return String(value);
        if (value && typeof value === 'object') {
          if (seen.has(value)) return tr('[Повторная ссылка]');
          seen.add(value);
        }
        return value;
      }, 2);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = el('a');
      link.href = url;
      link.download = 'beyond-birth-save.json';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'quiet'));
    app.replaceChildren(panel(tr('Загрузка жизни'), el('p', '', description), actions));
  }
}

function mount(session: LifeSession): void {
  let screen: 'home' | 'birth' | 'play' | 'diary' | 'achievements' | 'archive' = 'home';
  let selected: ActionOption | null = null;
  let previewButton = '';
  let limit = 50;
  let busy = false;
  let autoplay = false;
  let autoplayDelay = readAutoplayDelay();
  let timer: number | undefined;

  function stopAutoplay(): void {
    autoplay = false;
    window.clearTimeout(timer);
  }

  function scheduleAutoplay(): void {
    window.clearTimeout(timer);
    if (!autoplay) return;
    timer = window.setTimeout(() => {
      const life = session.current?.life;
      if (autoplay && screen === 'play' && life?.status.type === 'active') {
        void commit(advanceAuto(life), 'play', true);
      }
    }, autoplayDelay * 1000);
  }

  function changeAutoplayDelay(delay: AutoplayDelay): void {
    autoplayDelay = delay;
    writeAutoplayDelay(delay);
    scheduleAutoplay();
  }

  function toggleAutoplay(): void {
    if (busy || session.current?.life.status.type !== 'active') return;
    if (autoplay) stopAutoplay();
    else { autoplay = true; scheduleAutoplay(); }
    render('autoplay');
  }

  function setScreen(next: typeof screen, focus = 'screen-title'): void {
    if (busy) return;
    stopAutoplay();
    screen = next;
    selected = null;
    limit = 50;
    notice.replaceChildren();
    render(focus);
  }

  function preview(option: ActionOption | null): void {
    if (busy) return;
    stopAutoplay();
    if (option) previewButton = document.activeElement?.id ?? '';
    selected = option;
    render(option ? 'action-preview' : previewButton);
  }

  async function commit(
    next: LifeSnapshot,
    destination: 'play' | 'diary' = 'play',
    automatic = false,
    newLife = false,
    decisionMade = false,
  ): Promise<void> {
    if (busy) return;
    if (!automatic) stopAutoplay();
    const previous = session.current?.life;
    if (next === previous) return;
    const previousFocus = document.activeElement?.id ?? '';
    busy = true;
    app.inert = true;
    notice.classList.remove('result');
    notice.replaceChildren(tr('Сохранение…'));
    try {
      const newAchievements = await session.commit(next, newLife);
      analytics?.trackSavedLifeChange(previous, next, newLife, decisionMade);
      selected = null;
      screen = destination;
      if (next.status.type !== 'active') stopAutoplay();
      const result = el('p', 'turn-result', destination === 'diary' ? tr('Запись добавлена в дневник.') : turnFeedback(previous, next));
      notice.replaceChildren(result);
      notice.classList.add('result');
      const focus = destination === 'diary' ? 'diary-text' : next.status.type === 'decision' ? 'turn-title'
        : previous?.status.type === 'active' && next.status.type === 'active' ? previousFocus : '';
      app.inert = false;
      const socialAction = next.status.type === 'active' && /^(sibling|romance)-/.test(previousFocus);
      render(socialAction ? 'dashboard-stats' : focus === 'apply-plan' ? 'life-plan'
        : focus || (autoplay ? undefined : 'screen-title'), autoplay || socialAction);
      enqueueAchievementToasts(newAchievements);
      scheduleAutoplay();
    } catch (error) {
      stopAutoplay();
      const autoButton = document.getElementById('autoplay');
      if (autoButton) autoButton.textContent = tr('Включить автоход');
      if (error instanceof SaveConflictError) {
        const reload = button(tr('Загрузить актуальную жизнь'), () => location.reload(), 'quiet');
        notice.replaceChildren(tr('Другая вкладка обновила сохранение. '), reload);
        reload.focus();
      } else {
        const retry = button(tr('Повторить запись'), () => void commit(next, destination, false, newLife, decisionMade), 'quiet');
        notice.replaceChildren(tr('Не удалось сохранить ход. Текущая жизнь сохранена в прежнем состоянии. '), retry);
        retry.focus();
      }
    } finally {
      busy = false;
      app.inert = false;
    }
  }

  function render(focus?: string, quiet = false): void {
    const life = session.current?.life ?? null;
    setGameplayHelp(screen === 'play' && life !== null && life.status.type !== 'dead');
    if (screen === 'birth') {
      app.replaceChildren(birthScreen(life, () => setScreen('home'), (name, sex) => {
        const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
        return startLife(createLife({ name, sex, seed }));
      }, (draft) => void commit(draft, 'play', false, true)));
    } else if (screen === 'diary' && life) {
      app.replaceChildren(diary(life, () => setScreen('play', 'open-diary'),
        (text) => void commit(addDiaryEntry(life, text), 'diary')));
    } else if (screen === 'achievements') {
      const items: readonly AchievementCollectionItem[] = session.achievementCollection();
      app.replaceChildren(achievementCollection(items, () => setScreen('home')));
    } else if (screen === 'archive') {
      app.replaceChildren(lifeArchive({
        entries: () => session.archiveEntries(),
        close: () => setScreen('home'),
        continueLife: () => setScreen('play'),
        saveAlbum: (lifeId, eventIndexes) => session.saveAlbum(lifeId, eventIndexes),
      }));
    } else if (screen === 'play' && life) {
      const mobilePanel = quiet && app.querySelector<HTMLElement>('.dashboard-grid')?.dataset.mobilePanel;
      const panels = ['.workspace', '.timeline', '.indicators'];
      const scroll = quiet ? panels.map((selector) => app.querySelector(selector)?.scrollTop ?? 0) : [];
      const expanded = quiet ? ['.social-details', '.romance-actions'].filter((selector) =>
        app.querySelector(`${selector}[open]`) !== null) : [];
      const home = () => setScreen('home');
      const more = () => { limit += 50; render('older-events', true); };
      const openDiary = () => setScreen('diary');
      const recordedAchievements = session.currentLifeAchievements();
      app.replaceChildren(life.status.type === 'dead' ? summary(life, limit, { home, more, openDiary }, recordedAchievements)
        : play(life, selected, limit, {
          commit: (next, decisionMade) => void commit(next, 'play', false, false, decisionMade), preview, home, more, diary: openDiary, auto: autoplay, toggleAuto: toggleAutoplay,
          delay: autoplayDelay, changeDelay: changeAutoplayDelay,
        }, recordedAchievements));
      if (mobilePanel) app.querySelector<HTMLButtonElement>(`#${mobilePanel}-tab`)?.click();
      for (const selector of expanded) app.querySelector(selector)?.setAttribute('open', '');
      for (const [index, top] of scroll.entries()) app.querySelector(panels[index]!)?.scrollTo(0, top);
    } else {
      app.replaceChildren(startScreen(life, () => setScreen('play'), () => setScreen('birth', 'birth-name'),
        () => setScreen('achievements', 'achievement-collection-title'),
        () => setScreen('archive', 'screen-title')));
    }
    if (focus) (document.getElementById(focus) ?? document.getElementById('screen-title'))?.focus({ preventScroll: quiet });
  }

  render();
}

