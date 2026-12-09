import './ui/styles.css';
import { button, el, heading } from './ui/elements';
import { feedbackDialog } from './ui/feedback-dialog';
import { getLanguage, setLanguage, translate } from './ui/i18n';

const app = document.querySelector<HTMLElement>('#app')!;
setLanguage(getLanguage());

function externalLink(label: string, href: string): HTMLAnchorElement {
  const link = el('a', '', label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noreferrer';
  return link;
}

const releaseInfo = el('details', 'site-notes',
  el('summary', '', translate('release-info-title', 'О модели и источниках данных')),
  el('p', '', translate('release-model',
    'Это вымышленная статистическая симуляция, а не прогноз для конкретного человека и не медицинская рекомендация. В игре есть темы смерти, утраты и психического здоровья.')),
  el('p', '',
    translate('release-data', 'Демографические данные: ООН, ДЭСВ, Отдел народонаселения, World Population Prospects 2024. Оценки за 2023 год адаптированы для игры по лицензии CC BY 3.0 IGO.'),
    ' ',
    externalLink(translate('release-credits', 'Источники данных'), 'https://population.un.org/wpp/'),
    ' · ',
    externalLink('CC BY 3.0 IGO', 'https://creativecommons.org/licenses/by/3.0/igo/')),
  el('p', '', translate('release-households',
    'Данные о размере домохозяйств: ООН, ДЭСВ, 2026 год. Данные об осадках: показатель Всемирного банка AG.LND.PRCP.MM за 2022 год.'),
    ' ',
    externalLink('UN household-size data', 'https://population.un.org/household/'),
    ' · ',
    externalLink('World Bank rainfall indicator', 'https://data.worldbank.org/indicator/AG.LND.PRCP.MM')),
  el('p', '', translate('release-saves',
    'Сохранения остаются в этом браузере и не синхронизируются с другими устройствами. Очистка данных сайта удалит их.')));
if (import.meta.env.MODE !== 'crazygames') {
  const masthead = document.querySelector<HTMLElement>('.masthead');
  if (masthead) {
    const feedback = feedbackDialog();
    const openFeedback = button(translate('feedback', 'Предложить или сообщить'),
      () => feedback.showModal(), 'feedback-entry', 'open-feedback');
    masthead.append(el('div', 'masthead-controls', openFeedback), feedback);
  }

  releaseInfo.append(el('p', '', translate('release-feedback',
    'Сообщение обратной связи не отправляется автоматически. Если вы отправите подготовленное письмо, в нём будут адрес страницы и сведения о браузере.')));
}
app.after(releaseInfo);

function showLanding(): void {
  const openGame = button(translate('open-game', 'Открыть игру'), () => void startGame(), 'primary', 'open-game');
  app.replaceChildren(el('section', 'intro',
    el('div', 'intro-copy',
      heading(translate('home-title', 'Целая жизнь впереди')),
      el('p', 'lede', translate('home-lede', 'Создайте героя, проживайте месяцы или годы и принимайте решения по мере взросления. Игра сохраняет каждый ход.')),
      openGame),
    el('div', 'intro-art')));
}

async function startGame(): Promise<void> {
  const openGame = document.getElementById('open-game') as HTMLButtonElement | null;
  if (openGame) {
    openGame.disabled = true;
    openGame.textContent = translate('loading-game', 'Загрузка игры…');
  }
  try {
    const appModule = await import('./app');
    await appModule.initialize();
  } catch (error) {
    console.error('Failed to load the game module.', error);
    app.replaceChildren(
      el('section', 'panel',
        heading(translate('game-load-failed-title', 'Не удалось загрузить игру')),
        el('p', 'helper', translate('game-load-failed', 'Проверьте подключение и перезагрузите страницу.')),
        button(translate('reload', 'Перезагрузить'), () => location.reload(), 'primary', 'reload-game')));
  }
}

showLanding();
