import { achievements } from '../sim/achievements';
import { button, el, facts, heading, panel } from './elements';
import type { LifeArchiveEntry } from '../storage/session';
import { ageLabel, careerLabels, countryLabel, educationLabels, employmentLabels, eventLabel } from './labels';
import { chronicle } from './play';
import { downloadAlbumImage } from './album-image';
import { tr } from './i18n';

interface LifeArchiveHandlers {
  readonly entries: () => readonly LifeArchiveEntry[];
  readonly close: () => void;
  readonly continueLife: () => void;
  readonly saveAlbum: (lifeId: string, eventIndexes: readonly number[]) => Promise<void>;
}

function statusLabel(status: LifeArchiveEntry['status']): string {
  switch (status) {
    case 'current': return tr('В процессе');
    case 'completed': return tr('Завершена');
    case 'interrupted': return tr('Прервана новой жизнью');
  }
}

export function lifeArchive(handlers: LifeArchiveHandlers): HTMLElement {
  const root = el('section', 'life-archive stack');
  let selectedLifeId: string | null = null;
  let entriesLimit = 20;
  let error = '';
  let busy = false;

  async function saveAlbum(lifeId: string, eventIndexes: readonly number[]): Promise<void> {
    if (busy) return;
    busy = true;
    error = '';
    render();
    try {
      await handlers.saveAlbum(lifeId, eventIndexes);
    } catch {
      error = tr('Не удалось сохранить альбом. Обновите страницу и попробуйте снова.');
    } finally {
      busy = false;
      render();
    }
  }

  async function exportAlbum(entry: LifeArchiveEntry): Promise<void> {
    if (busy) return;
    busy = true;
    error = '';
    render();
    try {
      const moments = entry.album.eventIndexes.map((index) => {
        const event = entry.saved.life.chronicle[index];
        if (!event) throw new Error('Album event is no longer available');
        return { age: ageLabel(event.ageInMonths), label: eventLabel(event) };
      });
      await downloadAlbumImage(entry.saved.life.birth.name, moments);
    } catch {
      error = tr('Не удалось создать изображение альбома.');
    } finally {
      busy = false;
      render();
    }
  }

  function renderList(entries: readonly LifeArchiveEntry[]): void {
    const list = el('div', 'archive-list');
    if (entries.length === 0) {
      list.append(el('p', 'helper', tr('Пока нет сохранённых жизней. Начните первую жизнь, чтобы она появилась здесь.')));
    }
    for (const entry of entries.slice(0, entriesLimit)) {
      const life = entry.saved.life;
      const open = button(life.birth.name, () => {
        selectedLifeId = entry.saved.lifeId;
        error = '';
        render();
      }, 'archive-entry');
      open.append(
        el('span', '', `${ageLabel(life.ageInMonths)} · ${countryLabel(life.birth.countryOfBirth)}`),
        el('span', 'archive-entry-status', statusLabel(entry.status)),
        el('span', 'archive-entry-count', tr`${entry.achievements.length} достижений`),
      );
      list.append(open);
    }
    if (entries.length > entriesLimit) {
      list.append(button(tr('Показать ещё'), () => {
        entriesLimit += 20;
        render();
      }, 'quiet'));
    }
    root.replaceChildren(
      heading(tr('Мои жизни')),
      el('div', 'turns', button(tr('Назад'), handlers.close, 'quiet')),
      panel(tr('Сохранённые жизни'), list),
    );
  }

  function renderDetail(entry: LifeArchiveEntry): void {
    const life = entry.saved.life;
    const lifeId = entry.saved.lifeId;
    const achievementsForLife = achievements(life, entry.achievements);
    const unlocked = achievementsForLife.filter((item) => item.unlocked);
    const achievementCards = unlocked.length
      ? unlocked.map((item) => el('article', 'achievement-card achievement-unlocked',
        el('span', 'achievement-mark', '✓'),
        el('div', 'achievement-card-content',
          el('strong', '', tr(item.title)),
          el('p', 'helper', tr(item.description)))))
      : [el('p', 'helper', tr('В этой жизни ни одно достижение пока не открыто.'))];

    const albumList = el('ol', 'album-moments');
    for (const [position, eventIndex] of entry.album.eventIndexes.entries()) {
      const event = life.chronicle[eventIndex];
      if (!event) continue;
      const controls = el('div', 'album-moment-controls');
      const move = (offset: -1 | 1) => {
        const next = [...entry.album.eventIndexes];
        const target = position + offset;
        [next[position], next[target]] = [next[target]!, next[position]!];
        void saveAlbum(lifeId, next);
      };
      const up = button('↑', () => move(-1), 'quiet');
      up.setAttribute('aria-label', tr('Переместить выше'));
      up.disabled = busy || position === 0;
      const down = button('↓', () => move(1), 'quiet');
      down.setAttribute('aria-label', tr('Переместить ниже'));
      down.disabled = busy || position === entry.album.eventIndexes.length - 1;
      const remove = button(tr('Убрать из альбома'), () => {
        void saveAlbum(lifeId, entry.album.eventIndexes.filter((index) => index !== eventIndex));
      }, 'quiet');
      remove.disabled = busy;
      controls.append(up, down, remove);
      albumList.append(el('li', 'album-moment',
        el('div', '', el('span', 'event-age', ageLabel(event.ageInMonths)), el('span', '', eventLabel(event))),
        controls));
    }
    if (entry.album.eventIndexes.length === 0) {
      albumList.append(el('li', 'helper', tr('В альбоме пока нет моментов.')));
    }

    const eventOptions = el('ol', 'archive-event-options');
    for (const [eventIndex, event] of life.chronicle.entries()) {
      const inAlbum = entry.album.eventIndexes.includes(eventIndex);
      const action = button(inAlbum ? tr('Убрать из альбома') : tr('Добавить момент'),
        () => void saveAlbum(lifeId, inAlbum
          ? entry.album.eventIndexes.filter((index) => index !== eventIndex)
          : [...entry.album.eventIndexes, eventIndex]), 'quiet');
      action.disabled = busy;
      eventOptions.append(el('li', '',
        el('span', 'event-age', ageLabel(event.ageInMonths)),
        el('span', '', eventLabel(event)),
        action));
    }
    const exportButton = button(tr('Скачать альбом как изображение'), () => void exportAlbum(entry), 'secondary');
    exportButton.disabled = busy || entry.album.eventIndexes.length === 0;
    const albumActions = el('div', 'turns', exportButton);
    const albumPanel = panel(tr('Альбом'),
      error ? el('p', 'notice error', error) : el('p', 'helper', tr('Выберите моменты из хроники и измените их порядок.')),
      albumList,
      albumActions,
      el('details', 'archive-event-picker',
        el('summary', '', tr('Выбрать момент из хроники')),
        eventOptions));

    const actions = el('div', 'turns', button(tr('Назад к списку'), () => {
      selectedLifeId = null;
      error = '';
      render();
    }, 'quiet'));
    if (entry.status === 'current' && life.status.type !== 'dead') {
      actions.append(button(tr('Продолжить жизнь'), handlers.continueLife, 'primary'));
    }
    const career = life.development.career
      ? tr(careerLabels[life.development.career])
      : tr('Не выбрана');
    const overview = panel(tr('Сведения о жизни'), facts([
      [tr('Статус'), statusLabel(entry.status)],
      [tr('Возраст'), ageLabel(life.ageInMonths)],
      [tr('Страна рождения'), countryLabel(life.birth.countryOfBirth)],
      [tr('Образование'), tr(educationLabels[life.development.education])],
      [tr('Занятость'), tr(employmentLabels[life.development.employment])],
      [tr('Профессия'), career],
    ]));
    const achievementsPanel = panel(tr('Достижения этой жизни'),
      el('p', 'achievement-count', tr`${unlocked.length} из ${achievementsForLife.length} открыто`),
      el('div', 'achievement-grid', ...achievementCards));
    root.replaceChildren(
      heading(life.birth.name),
      actions,
      overview,
      achievementsPanel,
      albumPanel,
      chronicle(life, life.chronicle.length, () => {}),
    );
  }

  function render(): void {
    const entries = handlers.entries();
    const selected = entries.find((entry) => entry.saved.lifeId === selectedLifeId);
    if (selected) renderDetail(selected);
    else {
      selectedLifeId = null;
      renderList(entries);
    }
  }

  render();
  return root;
}
