import { button, el, heading, panel } from './elements';
import { ageLabel } from './labels';
import type { AchievementCollectionItem } from '../storage/session';
import { tr } from './i18n';

function rarityLabel(rarity: AchievementCollectionItem['rarity']): string {
  switch (rarity) {
    case 'common': return tr('Обычное');
    case 'rare': return tr('Редкое');
    case 'legendary': return tr('Легендарное');
  }
}

function scopeLabel(scope: AchievementCollectionItem['scope']): string {
  switch (scope) {
    case 'profile': return tr('Профиль');
    case 'life': return tr('Жизнь');
    case 'cumulative': return tr('Накопительное');
  }
}

function card(item: AchievementCollectionItem): HTMLElement {
  const marker = item.rarity === 'legendary' ? '✦' : item.rarity === 'rare' ? '◆' : '✓';
  const details = [
    el('span', `achievement-rarity rarity-${item.rarity}`, rarityLabel(item.rarity)),
    el('span', 'achievement-scope', scopeLabel(item.scope)),
  ];
  if (item.progress) {
    details.push(el('span', 'achievement-progress',
      tr`Прогресс: ${item.progress.current} из ${item.progress.target}`));
  }
  if (item.firstUnlock?.lifeName && item.firstUnlock.ageInMonths !== null) {
    details.push(el('span', 'achievement-first-unlock',
      tr`Впервые получено: ${item.firstUnlock.lifeName} · ${ageLabel(item.firstUnlock.ageInMonths)}`));
  }

  return el('article', `achievement-card ${item.unlocked ? 'achievement-unlocked' : 'achievement-locked'}`,
    el('span', `achievement-mark rarity-${item.rarity}`, item.unlocked ? marker : '○'),
    el('div', 'achievement-card-content',
      el('strong', '', tr(item.title)),
      el('p', 'helper', tr(item.description)),
      el('div', 'achievement-tags', ...details)));
}

export function achievementCollection(
  items: readonly AchievementCollectionItem[],
  close: () => void,
): HTMLElement {
  const title = heading(tr('Коллекция достижений'));
  title.id = 'achievement-collection-title';
  const filter = el('select', 'achievement-filter');
  filter.setAttribute('aria-label', tr('Фильтр по редкости'));
  filter.append(
    new Option(tr('Все редкости'), 'all'),
    new Option(tr('Обычное'), 'common'),
    new Option(tr('Редкое'), 'rare'),
    new Option(tr('Легендарное'), 'legendary'),
  );
  const count = el('p', 'achievement-count');
  const grid = el('div', 'achievement-grid');

  function render(): void {
    const visible = filter.value === 'all' ? items : items.filter((item) => item.rarity === filter.value);
    const unlocked = visible.filter((item) => item.unlocked).length;
    count.textContent = tr`Открыто ${unlocked} из ${visible.length}`;
    grid.replaceChildren(...visible.map(card));
  }

  filter.addEventListener('change', render);
  render();
  return el('section', 'achievement-collection stack',
    title,
    panel(tr('Достижения в этом браузере'),
      el('p', 'helper', tr('Открытия и прогресс сохраняются только в этом браузере.')),
      el('label', 'field', tr('Редкость'), filter),
      count,
      grid),
    el('div', 'turns', button(tr('Назад'), close, 'quiet')));
}
