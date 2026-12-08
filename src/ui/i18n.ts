export const languages = [
  ['en', 'English'], ['ru', 'Русский'],
] as const;

export type Language = (typeof languages)[number][0];

const storageKey = 'beyond-birth-language';

export function getLanguage(): Language {
  const saved = localStorage.getItem(storageKey);
  return languages.some(([code]) => code === saved) ? saved as Language : 'en';
}

export function setLanguage(language: Language): void {
  localStorage.setItem(storageKey, language);
  document.documentElement.lang = language;
  document.documentElement.dir = 'ltr';
}

const common: Record<string, Record<string, string>> = {
  ru: {},
  en: {
    'home-title': 'A whole life ahead',
    'feedback-title': 'Suggest or report',
    'feedback-category': 'Type',
    'feedback-suggestion': 'Suggestion',
    'feedback-bug': 'Bug',
    'feedback-question': 'Question',
    'feedback-other': 'Other',
    'feedback-name': 'Name',
    'feedback-contact': 'Email for reply',
    'feedback-message': 'Message',
    'feedback-placeholder': 'Describe a suggestion, reproduction steps, or a problem…',
    'feedback-hint': 'We will prepare an email to {email} in your email app. It is not sent automatically; open the app and click “Send”.',
    'feedback-cancel': 'Cancel',
    'feedback-submit': 'Open email',
    'home-lede-saved': 'Every choice leaves a mark. Return to the hero’s life or begin another story from scratch.',
    'saved-none': 'None yet',
    'new-life': 'New life',
    'continue': 'Continue',
    'open-summary': 'Open life summary',
    'feedback': 'Feedback',
    'odds': 'How chances work',
    'home-eyebrow': 'Saved history',
    'home-eyebrow-new': 'New story',
    'home-lede': 'Create a hero, live through months or years, and make decisions as they grow. Every turn is saved.',
    'release-info-title': 'About this simulation',
    'release-model': 'This is a fictional statistical simulation, not a prediction for any individual or medical advice. It includes death, grief, and mental-health themes.',
    'release-data': 'Demographic data: United Nations DESA, Population Division, World Population Prospects 2024. The 2023 estimates are adapted for this game under CC BY 3.0 IGO.',
    'release-households': 'Household-size data: United Nations DESA, 2026. Rainfall data: World Bank indicator AG.LND.PRCP.MM, 2022.',
    'release-saves': 'Life saves stay in this browser and do not sync to other devices. Clearing this site’s browser data deletes them.',
    'release-feedback': 'Feedback is not sent automatically. If you send the prepared message, it includes this page URL and browser details.',
    'release-credits': 'Data sources and model assumptions',
    'open-game': 'Open game',
    'loading-game': 'Loading game…',
    'game-load-failed-title': 'Could not load the game',
    'game-load-failed': 'Check your connection and reload the page.',
    'reload': 'Reload',
  },
  zh: { 'new-life': '新生活', 'continue': '继续', 'open-summary': '查看人生总结', 'feedback': '反馈', 'odds': '概率说明', 'home-eyebrow': '已保存的故事', 'home-eyebrow-new': '新故事', 'home-title': '前方是一整段人生', 'saved-none': '暂无', 'home-lede-saved': '每个选择都会留下痕迹。回到主角的人生，或重新开始另一段故事。', 'home-lede': '创建角色，逐月或逐年生活，并在成长过程中作出决定。每一步都会保存。' },
  es: { 'new-life': 'Nueva vida', 'continue': 'Continuar', 'open-summary': 'Abrir resumen', 'feedback': 'Comentarios', 'odds': 'Cómo funcionan las probabilidades', 'home-eyebrow': 'Historia guardada', 'home-eyebrow-new': 'Historia nueva', 'home-title': 'Toda una vida por delante', 'saved-none': 'Ninguna', 'home-lede-saved': 'Cada decisión deja huella. Vuelve a la vida del personaje o empieza otra desde cero.', 'home-lede': 'Crea un personaje, vive meses o años y toma decisiones mientras crece. Cada turno se guarda.' },
  hi: { 'new-life': 'नई जिंदगी', 'continue': 'जारी रखें', 'open-summary': 'जीवन सारांश खोलें', 'feedback': 'प्रतिक्रिया', 'odds': 'संभावनाएं कैसे काम करती हैं', 'home-eyebrow': 'सहेजी हुई कहानी', 'home-eyebrow-new': 'नई कहानी', 'home-title': 'आगे पूरी जिंदगी है', 'saved-none': 'अभी नहीं', 'home-lede-saved': 'हर फैसला निशान छोड़ता है। नायक की जिंदगी में लौटें या नई कहानी शुरू करें।', 'home-lede': 'एक पात्र बनाएं, महीने या वर्ष जिएं और बढ़ने के साथ फैसले लें। हर बारी सहेजी जाती है।' },
  ar: { 'new-life': 'حياة جديدة', 'continue': 'متابعة', 'open-summary': 'فتح ملخص الحياة', 'feedback': 'ملاحظات', 'odds': 'كيف تعمل الاحتمالات', 'home-eyebrow': 'قصة محفوظة', 'home-eyebrow-new': 'قصة جديدة', 'home-title': 'حياة كاملة تنتظرك', 'saved-none': 'لا توجد', 'home-lede-saved': 'كل قرار يترك أثراً. عد إلى حياة البطل أو ابدأ قصة أخرى من جديد.', 'home-lede': 'أنشئ بطلاً، واعش شهوراً أو سنوات، واتخذ قرارات مع نموه. يتم حفظ كل دور.' },
  fr: { 'new-life': 'Nouvelle vie', 'continue': 'Continuer', 'open-summary': 'Voir le bilan', 'feedback': 'Retour', 'odds': 'Comment fonctionnent les chances', 'home-eyebrow': 'Histoire sauvegardée', 'home-eyebrow-new': 'Nouvelle histoire', 'home-title': 'Toute une vie devant vous', 'saved-none': 'Aucune', 'home-lede-saved': 'Chaque choix laisse une trace. Reprenez la vie du héros ou commencez une autre histoire.', 'home-lede': 'Créez un personnage, vivez mois ou années et prenez des décisions en grandissant. Chaque tour est enregistré.' },
  de: { 'new-life': 'Neues Leben', 'continue': 'Fortsetzen', 'open-summary': 'Lebenszusammenfassung öffnen', 'feedback': 'Feedback', 'odds': 'Wie Chancen funktionieren', 'home-eyebrow': 'Gespeicherte Geschichte', 'home-eyebrow-new': 'Neue Geschichte', 'home-title': 'Ein ganzes Leben liegt vor dir', 'saved-none': 'Noch keine', 'home-lede-saved': 'Jede Entscheidung hinterlässt Spuren. Setze das Leben fort oder beginne eine neue Geschichte.', 'home-lede': 'Erstelle einen Helden, erlebe Monate oder Jahre und triff Entscheidungen beim Erwachsenwerden. Jeder Zug wird gespeichert.' },
  pt: { 'new-life': 'Nova vida', 'continue': 'Continuar', 'open-summary': 'Abrir resumo da vida', 'feedback': 'Feedback', 'odds': 'Como funcionam as chances', 'home-eyebrow': 'História salva', 'home-eyebrow-new': 'Nova história', 'home-title': 'Uma vida inteira pela frente', 'saved-none': 'Nenhuma', 'home-lede-saved': 'Cada escolha deixa uma marca. Volte à vida do personagem ou comece outra história.', 'home-lede': 'Crie um personagem, viva meses ou anos e tome decisões ao crescer. Cada turno é salvo.' },
  ja: { 'new-life': '新しい人生', 'continue': '続ける', 'open-summary': '人生のまとめを開く', 'feedback': 'フィードバック', 'odds': '確率の仕組み', 'home-eyebrow': '保存された物語', 'home-eyebrow-new': '新しい物語', 'home-title': 'これから始まる長い人生', 'saved-none': 'まだありません', 'home-lede-saved': '選択の一つひとつが軌跡になります。主人公の人生を続けるか、新しい物語を始めましょう。', 'home-lede': '主人公を作り、月や年を過ごしながら成長の判断をしてください。すべてのターンは保存されます。' },
  ko: { 'new-life': '새로운 삶', 'continue': '계속하기', 'open-summary': '인생 요약 열기', 'feedback': '의견 보내기', 'odds': '확률 작동 방식', 'home-eyebrow': '저장된 이야기', 'home-eyebrow-new': '새 이야기', 'home-title': '앞에 펼쳐진 온전한 삶', 'saved-none': '없음', 'home-lede-saved': '모든 선택은 흔적을 남깁니다. 주인공의 삶을 이어가거나 새로운 이야기로 시작하세요.', 'home-lede': '주인공을 만들고, 월별 또는 연도별로 생활하며 성장 과정에서 선택하세요. 모든 턴이 저장됩니다.' },
};

const englishText: Record<string, string> = {
  'Язык игры': 'Language',
  'Загрузка…': 'Loading…',
  'Сохранение…': 'Saving…',
  'Целая жизнь впереди': 'A whole life ahead',
  'Как работают шансы': 'How the odds work',
  'Предложить или сообщить': 'Send feedback',
  'Продолжение': 'Continue your story',
  'Случайность': 'Randomness',
  'Сохранённая жизнь': 'Saved life',
  'Сохранённая история': 'Saved life',
  'Новая история': 'New story',
  'Новая жизнь': 'New life',
  'Запустите первую жизнь': 'Start your first life',
  'Жизнь завершена': 'Life complete',
  'История продолжается': 'Life in progress',
  'Новая жизнь откроет анкету. Чтобы заменить сохранение, нужно подтвердить замену.':
    'Starting a new life opens a form. Confirm before replacing your saved life.',
  'Женский': 'Female',
  'Мужской': 'Male',
  'Имя героя': 'Character name',
  'Герой': 'Character',
  'Пол': 'Sex',
  'Показать стартовые условия': 'Preview starting conditions',
  'Введите имя героя.': 'Enter a character name.',
  'Подтвердите замену сохранённой жизни.': 'Confirm replacing the saved life.',
  'Стартовые условия': 'Starting conditions',
  'Показать более ранние записи': 'Show earlier entries',
  'Хроника': 'Timeline',
  'Навыки': 'Skills',
  'Характер': 'Character',
  'Черты проявятся через трудные решения и повторяющийся жизненный опыт.':
    'Traits emerge from difficult choices and repeated life experiences.',
  'Цели жизни': 'Life goals',
  'Снять цель': 'Remove goal',
  'Поставить цель': 'Set goal',
  'Выбрать цели': 'Choose goals',
  'Можно выбрать до трёх целей. Прогресс обновляется реальными решениями и изменениями в жизни.':
    'Choose up to three goals. Progress reflects choices and changes in the character’s life.',
  'Без плана': 'No plan',
  'Применить план': 'Apply plan',
  'Герой будет проживать месяцы без выбранного занятия.':
    'The character will live each month without a selected activity.',
  'Что герой делает каждый месяц': 'Monthly plan',
  'Выбрать план': 'Choose a plan',
  'Текущий план — без плана.': 'Current plan: none.',
  'Продвинуть время': 'Advance time',
  'Прожить месяц': 'Live one month',
  'Один шаг вперёд. Удобно, если вы хотите менять план по ходу жизни.':
    'Advance one step. Choose this to adjust the plan as life unfolds.',
  'Прожить год': 'Live one year',
  'До 12 месяцев. Важный выбор или смерть остановят ход раньше.':
    'Advance up to 12 months. A major choice or death will stop the turn early.',
  'До четырёх лет': 'Advance to age four',
  'Прожить раннее детство одним ходом. Игра остановится при важном событии или смерти.':
    'Advance through early childhood in one turn. The game stops at a major event or death.',
  'Задержка автохода': 'Autoplay delay',
  'Остановить автоход': 'Stop autoplay',
  'Включить автоход': 'Start autoplay',
  'Автоход проживает месяцы за вас и останавливается у важных решений.':
    'Autoplay advances months for you and stops at important choices.',
  'В раннем детстве события попадают в хронику. Первое решение появится в четыре года.':
    'Early-childhood events appear in the timeline. The first choice comes at age four.',
  'Время на паузе': 'Time paused',
  'Подать заявку на новую постоянную работу можно через два месяца.':
    'You can apply for another permanent job in two months.',
  'Что можно сделать сейчас': 'Available actions',
  'Откройте вариант, чтобы увидеть условия и подтвердить действие.':
    'Open an option to review its conditions and confirm the action.',
  'К вариантам': 'Back to choices',
  'Подтвердить': 'Confirm',
  'Действие произойдёт сразу. Возраст изменится только после хода.':
    'The action happens immediately. Age advances only when you take a turn.',
  'Самочувствие': 'Wellbeing',
  'Настроение': 'Mood',
  'Здоровье': 'Health',
  'Физическое состояние': 'Physical condition',
  'Привлекательность': 'Appearance',
  'Доверие': 'Trust',
  'Поддержка': 'Support',
  'Длительность': 'Duration',
  'Есть': 'Available',
  'Не подключена': 'Not in place',
  'Обратиться за медицинской помощью': 'Seek medical care',
  'Романтика': 'Relationships',
  'Дневник': 'Diary',
  'Меню': 'Menu',
  'Условия при рождении': 'Birth circumstances',
  'Страна рождения': 'Birth country',
  'Достаток': 'Wealth',
  'Образование': 'Education',
  'Занятость': 'Employment',
  'Карьерная траектория': 'Career path',
  'Большой проект': 'Major project',
  'Людей в доме при рождении': 'Household size at birth',
  'Семья': 'Family',
  'Старшие братья и сёстры': 'Older siblings',
  'Показатели героя': 'Character stats',
  'Управление жизнью': 'Life controls',
  'Журнал жизни': 'Life timeline',
  'Разделы игры': 'Game sections',
  'Итог жизни': 'Life summary',
  'Прожитая жизнь': 'A life lived',
  'Причина смерти': 'Cause of death',
  'Страны проживания': 'Countries lived in',
  'Ключевые события': 'Key moments',
  'Альтернативные версии': 'Alternate outcomes',
  'Это не предсказания, а честные варианты того, как могли измениться последствия ключевых решений.':
    'These are not predictions; they show how key choices might have changed the outcome.',
  'Достижения': 'Achievements',
  'В этой жизни ни одно достижение пока не открыто. Новая жизнь даст новые возможности.':
    'No achievements have been unlocked in this life yet. A new life brings new opportunities.',
  'Открытые достижения': 'Achievements unlocked',
  'Ключевые решения': 'Key choices',
  'Вернуться в меню': 'Return to menu',
  'Урок жизни': 'Life lesson',
  'Закрыть': 'Close',
  'К жизни': 'Back to life',
  'Личный дневник': 'Personal diary',
  'Мои записи': 'My entries',
  'Здесь будут ваши записи от лица героя.': 'Your character’s diary entries will appear here.',
  'Дневник заполнен': 'Diary is full',
  'Новая запись': 'New entry',
  'Что хочется запомнить об этом месяце?': 'What would you like to remember about this month?',
  'Сохранить запись': 'Save entry',
  'Запись от лица героя': 'Write as your character',
  'Напишите хотя бы несколько слов.': 'Write at least a few words.',
  'Семья, в которой вырос герой': 'The character’s family',
  'Кто воспитывал': 'Caregivers',
  'Достаток семьи': 'Family means',
  'Здоровье при рождении': 'Health at birth',
  'Круг общения': 'Social circle',
  'Последние общие воспоминания': 'Recent shared memories',
  'Общие воспоминания появятся по ходу жизни.': 'Shared memories will appear as life unfolds.',
  'Детали семьи и общие воспоминания': 'Family and shared memories',
  'Провести время вместе': 'Spend time together',
  'Тип обращения': 'Topic',
  'Имя': 'Name',
  'Почта для ответа': 'Email for a reply',
  'Сообщение': 'Message',
  'Необязательно': 'Optional',
  'Предложение': 'Suggestion',
  'Ошибка или баг': 'Bug report',
  'Вопрос': 'Question',
  'Другое': 'Other',
  'Отмена': 'Cancel',
  'Открыть письмо': 'Open email draft',
  'Скопировать текст': 'Copy message',
  'Не удалось сохранить ход. Текущая жизнь сохранена в прежнем состоянии.':
    'Could not save this turn. Your previous save is unchanged.',
  'Другая вкладка обновила сохранение.': 'Another tab updated this save.',
  'Загрузить актуальную жизнь': 'Load the latest save',
  'Повторить запись': 'Retry save',
  'Повторить загрузку': 'Retry loading',
  'Загрузка жизни': 'Loading life',
  'Сохранение повреждено.': 'The save is damaged.',
  'Эта версия игры не может открыть сохранение. Попробуйте версию игры, создавшую его.':
    'This game version cannot open the save. Try the version that created it.',
  'Сохранение использует другой набор демографических данных.':
    'This save uses a different demographic dataset.',
  'Хранилище браузера недоступно. Проверьте настройки браузера и повторите попытку.':
    'Browser storage is unavailable. Check your browser settings and try again.',
  'Скачать копию сохранения': 'Download a copy of the save',
  'Обычное': 'Typical',
  'Требуется поддержка': 'Needs support',
  'Требовалась поддержка': 'Needed support',
  'Другие опекуны': 'Other caregivers',
  'Двое родителей': 'Two parents',
  'Один родитель': 'One parent',
  'Ограниченный': 'Limited',
  'Средний': 'Moderate',
  'Высокий': 'High',
  'Стабильное состояние': 'Stable',
  'Трудности в группе': 'Difficulties at school',
  'Замкнутость': 'Withdrawal',
  'Восстановление': 'Recovery',
  'Кризис пройден': 'Crisis resolved',
  'Тревожное состояние': 'Anxiety',
  'Депрессивное состояние': 'Depression',
  'Истощение': 'Burnout',
  'Критический риск: нужна срочная поддержка': 'Critical risk: urgent support needed',
  'Нет устойчивых признаков расстройства': 'No persistent signs of a disorder',
  'Нет заметных признаков': 'No noticeable symptoms',
  'Лёгкая выраженность': 'Mild',
  'Сильная выраженность': 'Severe',
  'Критическая выраженность': 'Critical',
  'Серьёзное ухудшение': 'Serious decline',
  'Хроническое состояние': 'Chronic condition',
  'Стабильное': 'Stable',
  'Психическое состояние': 'Mental health',
  'Выраженность': 'Severity',
  'О герое': 'Character profile',
  'Стойкость': 'Resilience',
  ' ед.': ' units',
  'После недавнего ухудшения ещё нужно время на восстановление.': 'Recovery from a recent setback takes time.',
  'В последние месяцы заметных проблем со здоровьем не было.': 'No notable health problems have occurred recently.',
  'Настроение отражает состояние сейчас, а психическое состояние — устойчивые изменения за несколько месяцев.':
    'Mood reflects how the character feels now, while mental health reflects lasting changes over several months.',
  'Чтобы сегодняшний вечер не заканчивался.': 'I wish this evening would never end.',
  'Чтобы кто-нибудь просто побыл рядом.': 'I wish someone would just stay with me.',
  'Найти место, где можно выдохнуть.': 'Find a place where I can breathe.',
  'Понять то, что пока кажется слишком сложным.': 'Understand something that still feels too difficult.',
  'Чтобы меня позвали в игру первыми.': 'I wish they would invite me to play first.',
  'Найти своё место и человека, с которым не нужно притворяться.': 'Find my place and someone I do not have to pretend around.',
  'Чтобы у этих отношений появилось спокойное завтра.': 'I hope these relationships have a peaceful tomorrow.',
  'Получить шанс, которого хватит на новую жизнь.': 'Get a chance to start a new life.',
  'Собрать жизнь, которая будет похожа на мою.': 'Build a life that feels like mine.',
  'Оставить близким что-то, что они будут вспоминать с улыбкой.': 'Leave my loved ones something to remember with a smile.',
  'Снова почувствовать, что впереди есть время.': 'Feel again that there is still time ahead.',
  'Успеть рассказать близким то, что обычно откладывалось.': 'Tell my loved ones what I have kept putting off.',
  'Как устроена случайность': 'How randomness works',
  'Игра сочетает реальные демографические данные с детерминированным случайным генератором. Решения меняют вероятности, но не устраняют случайность полностью.':
    'The game combines real demographic data with a deterministic random-number generator. Choices change probabilities but never remove uncertainty entirely.',
  'Начало жизни': 'Starting life',
  'Смертность': 'Mortality',
  'Серьёзное здоровье': 'Serious health',
  'Решения и навыки': 'Choices and skills',
  'Обычные и редкие события': 'Common and rare events',
  'Демографическая база — UN World Population Prospects 2024, snapshot ':
    'Demographic baseline — UN World Population Prospects 2024, snapshot ',
  ', базовый год ': ', baseline year ',
  'Ежемесячный риск берётся из таблиц ООН для страны, пола и возраста. В дальнейшие годы решение мало изменить этот базовый риск прямыми действиями.':
    'Monthly risk comes from UN tables for the character’s country, sex, and age. Choices have little direct effect on this baseline risk.',
  'Источники и границы модели': 'Sources and limits of the model',
  'Страна выбирается по доле рождений среди 193 стран. Семья и достаток выпадают независимо от имени.':
    'The country is sampled by its share of births across 193 countries. Family and wealth are sampled independently of the name.',
  'Это статистическая модель, а не медицинский или официальный прогноз конкретного человека.':
    'This is a statistical model, not medical advice or an official forecast for any individual.',
  'Одни и те же имя и seed создают одинаковую последовательность случайных бросков. Новая жизнь с другим seed получает другой набор событий, хотя шансы остаются такими же.':
    'The same name and seed produce the same sequence of random outcomes. A new seed changes the events, while the underlying odds stay the same.',
  'Страна рождения выпадет среди 193 стран по данным ООН за ': 'The birth country is sampled from 193 countries using UN data for ',
  ' год. Семью и стартовые условия можно будет посмотреть и перебросить.':
    '. You can review and reroll the family and starting conditions.',
  'Двое опекунов': 'Two caregivers',
  'Обычный достаток': 'Typical means',
  'Нужна поддержка со здоровьем': 'Health needs support',
  'Умереть до 5 лет': 'Death before age 5',
  'Умереть до 18 лет': 'Death before age 18',
  'Дожить до 65 лет': 'Survive to age 65',
  'Без обращения риск смертности у героя с тяжёлым состоянием начинается с ×2.5. Каждый полный год без помощи увеличивает множитель на 0.5, максимум — ×5.5.':
    'Without care, mortality risk for a serious untreated condition starts at ×2.5. Each full year without care adds 0.5, up to ×5.5.',
  'Восстановление и медицинская помощь могут вернуть состояние к поддерживаемому лечению.':
    'Recovery and medical care can bring a condition back under managed treatment.',
  'Тревога появляется после накопленного стресса и слабой поддержки. Потери, перегрузка, одиночество и повторяющиеся трудные события увеличивают накопленный стресс.':
    'Anxiety can follow accumulated stress and limited support. Loss, overload, isolation, and repeated hardship add to stress.',
  'Помощь близких, обращение за профессиональной поддержкой и снижение нагрузки могут ускорить восстановление.':
    'Support from loved ones, professional care, and reducing demands can help recovery.',
  'Учёба, общение и практика ежемесячно развивают навыки по выбранному плану. Трудные решения дают черты с конкретными бонусами к поступлению, работе и будущим шансам.':
    'Study, socializing, and practice build skills each month. Difficult choices shape traits that can affect education, work, and future odds.',
  'План изменяет жизнь, но не гарантирует успех действия.': 'A plan can shape a life, but it cannot guarantee success.',
  'Редкие встречи и воспоминания имеют шанс около 0.15% за подходящий месяц. Большинство обычных событий выбираются по возрасту, плану, окружению и недавней хронике.':
    'Rare encounters and memories have about a 0.15% chance in an eligible month. Most events depend on age, plans, surroundings, and recent history.',
  'Повторные события блокируются на несколько месяцев, чтобы жизнь не превращалась в бесконечный повтор.':
    'Events are temporarily suppressed after occurring to keep the story from repeating endlessly.',
  'Шанс страны рассчитан по доле рождений в статистике ООН за базовый 2023 год. При перебросе имя и пол сохранятся.':
    'Country odds are based on the UN birth statistics for the 2023 baseline year. Rerolling keeps the name and sex.',
  'К анкете': 'Back to form',
  'Перебросить': 'Reroll',
  'Начать жизнь': 'Start life',
  'Шанс выпадения страны': 'Country selection chance',
  'по доле рождений': 'of births',
  'Людей в семье': 'Household size',
  'Взрослые в семье': 'Adults in household',
  'Стартовое здоровье': 'Starting health',
  'Помогите улучшить игру: предложение, баг или заметка о том, что не работает.':
    'Help improve the game: share a suggestion, report a bug, or tell us what is not working.',
  'Адрес, тема и текст скопированы. Вставьте их в любое почтовое приложение.':
    'The recipient, subject, and message were copied. Paste them into your email app.',
  'Скопируйте вручную. Адрес': 'Copy this address manually',
  'Почтовое приложение открыто для черновика. Нажмите «Отправить» в приложении; если окна не появилось, используйте «Скопировать текст».':
    'An email draft was opened. Send it from your email app. If no window appeared, use “Copy message”.',
  'Тип': 'Type',
  'Кому': 'To',
  'Тема': 'Subject',
  'Симуляция «Вся жизнь впереди»': 'A whole life ahead',
  'Изображение': 'Image',
  'Родитель': 'Parent',
  'Брат': 'Brother',
  'Сестра': 'Sister',
  'Мама': 'Mother',
  'Папа': 'Father',
  'Нет плана': 'No plan',
  'План — ': 'Plan: ',
  'Текущий план — ': 'Current plan: ',
  'Шанс в симуляции — ': 'Simulation chance: ',
  'Шанс ': 'Chance ',
  'Вокруг героя · ': 'Around the character · ',
  'Желание: «': 'A wish: “',
  '»': '”',
  'Жизнь началась. Выберите, на сколько продвинуть время.': 'Life has begun. Choose how far to advance time.',
  'Решение принято. Теперь можно продолжить время.': 'Choice made. You can advance time now.',
  'Изменения сохранены.': 'Changes saved.',
  'Запись добавлена в дневник.': 'Diary entry saved.',
  'Эта жизнь хранится только в браузере.': 'This life is stored only in this browser.',
  'Сохранения остаются в этом браузере и не синхронизируются с другими устройствами. Очистка данных сайта удалит их.':
    'Life saves stay in this browser and do not sync to other devices. Clearing this site’s browser data deletes them.',
  'Это вымышленная статистическая симуляция, а не прогноз для конкретного человека и не медицинская рекомендация. В игре есть темы смерти, утраты и психического здоровья.':
    'This is a fictional statistical simulation, not an individual prediction or medical advice. It includes themes of death, loss, and mental health.',
  'Демографические данные: ООН, ДЭСВ, Отдел народонаселения, World Population Prospects 2024. Оценки за 2023 год адаптированы для игры по лицензии CC BY 3.0 IGO.':
    'Demographic data: United Nations DESA, Population Division, World Population Prospects 2024. The 2023 estimates are adapted for this game under CC BY 3.0 IGO.',
  'Данные о размере домохозяйств: ООН, ДЭСВ, 2026 год. Данные об осадках: показатель Всемирного банка AG.LND.PRCP.MM за 2022 год.':
    'Household-size data: United Nations DESA, 2026. Rainfall data: World Bank indicator AG.LND.PRCP.MM, 2022.',
  'Сообщение обратной связи не отправляется автоматически. Если вы отправите подготовленное письмо, в нём будут адрес страницы и сведения о браузере.':
    'Feedback is not sent automatically. If you send the prepared message, it includes this page URL and browser details.',
  'О модели и источниках данных': 'About this simulation',
  'Источники данных': 'Data sources',
  'Развивает навык учёбы. Это повышает шансы на поступление.':
    'Builds study skills and improves the chance of admission.',
  'Развивает творчество.': 'Builds creativity.',
  'Развивает навык общения. Это помогает на собеседовании.':
    'Builds social skills that can help in an interview.',
  'Повышает привлекательность.': 'Improves appearance.',
  'Развивает навык учёбы и укрепляет доверие в семье.':
    'Builds study skills and strengthens family trust.',
  'Развивает общение и помогает завести друга детства.':
    'Builds social skills and can help make a childhood friend.',
  'Разговор с близкими улучшит настроение и запустит восстановление.':
    'Talking with loved ones can improve mood and begin recovery.',
  'Можно дать себе время. Если трудности сохранятся, через три месяца придётся выбрать снова.':
    'Take some time. If the difficulties continue, you will choose again in three months.',
  'Смена окружения запустит постепенное восстановление.':
    'A change of surroundings can begin a gradual recovery.',
  'Профессиональная помощь даст план восстановления. Это не мгновенное решение, но состояние может постепенно измениться.':
    'Professional care can provide a recovery plan. It is not an instant fix, but things can gradually improve.',
  'Честный разговор с близким человеком уменьшит одиночество и укрепит связь.':
    'An honest conversation with someone close can ease loneliness and strengthen the relationship.',
  'Снижение нагрузки и сон помогут восстановить силы, если дать себе время.':
    'Reducing demands and getting enough sleep can help restore energy over time.',
  'Состояние останется без поддержки. Если трудности продолжатся, оно может усилиться.':
    'The condition will remain unsupported. If difficulties continue, it may worsen.',
  'Срочная помощь и человек рядом снизят непосредственный риск и запустят план безопасности.':
    'Urgent care and having someone nearby can reduce immediate risk and start a safety plan.',
  'Герою исполнилось четыре года. Выберите, чем заняться с близкими.':
    'The character has turned four. Choose an activity to do with someone close.',
  'Выберите занятие, которое станет ежемесячным планом.':
    'Choose an activity to become the monthly plan.',
  'Выберите, с чего начать взрослую жизнь. К учёбе или работе можно вернуться позже.':
    'Choose how to begin adult life. Education or work can be revisited later.',
  'Решите, как герой будет жить после 65 лет.': 'Choose how the character will live after age 65.',
  'У каждого решения будут последствия.': 'Every choice has consequences.',
  'Выберите, как герой переживёт потерю близкого.':
    'Choose how the character will cope with the loss of someone close.',
  'Выберите, как герой справится с трудностями в группе.':
    'Choose how the character will handle difficulties with classmates.',
  'Состояние длится достаточно долго, чтобы попросить помощи. Выберите первый шаг, а не идеальное решение.':
    'The difficulties have lasted long enough to ask for help. Choose a first step, not a perfect solution.',
  'Развивает творчество, укрепляет дружбу и запускает план «Творчество».':
    'Builds creativity, strengthens friendships, and starts the Creativity plan.',
  'Развивает общение, укрепляет дружбу и запускает план «Общение».':
    'Builds social skills, strengthens friendships, and starts the Social Life plan.',
  'При успехе герой получит высшее образование и сможет претендовать на работу специалиста.':
    'Success earns a degree and makes specialist jobs an option.',
  'Даёт квалификацию и открывает возможность работать по специальности.':
    'Earns a qualification and opens the way to work in a trade.',
  'Даёт работу с заработком 1 ед. достатка за прожитый месяц.':
    'Provides a job that earns 1 wealth unit per month lived.',
  'При успехе герой получит работу с заработком 2 ед. достатка за прожитый месяц.':
    'Success earns a specialist job that pays 2 wealth units per month lived.',
  'Выбор направления открывает постепенный рост навыков и дополнительный доход.':
    'Choosing a path gradually builds skills and adds income.',
  'Потребуется вложение капитала. Проект будет приносить доход и постепенно развиваться.':
    'Requires an investment. The project can earn income and grow over time.',
  'Герой выйдет на пенсию. Зарплата перестанет начисляться.':
    'The character will retire and stop earning a salary.',
  'Текущая работа и ежемесячный заработок сохранятся.':
    'The current job and monthly income will continue.',
  'Устанавливает план «Общение». Навыки будут расти с каждым прожитым месяцем.':
    'Starts the Social Life plan. Skills grow with each month lived.',
  'Устанавливает план «Стиль и уход». Привлекательность будет расти с каждым прожитым месяцем.':
    'Starts the Style and Self-Care plan. Appearance improves with each month lived.',
  'При отказе можно попробовать снова через три месяца.':
    'If unsuccessful, try again in three months.',
  'При отказе текущая занятость сохранится.':
    'If unsuccessful, the current employment will remain.',
  'Вступить в школьный кружок': 'Join a school club',
  'Помочь местному сообществу': 'Volunteer in the community',
  'Попробовать поступить в университет': 'Apply to university',
  'Получить профессиональную квалификацию': 'Earn a vocational qualification',
  'Устроиться на работу начального уровня': 'Get an entry-level job',
  'Пройти собеседование на должность специалиста': 'Interview for a specialist role',
  'Выбрать карьерную траекторию': 'Choose a career path',
  'Начать большой жизненный проект': 'Start a major life project',
  'Выйти на пенсию': 'Retire',
  'Продолжить работать': 'Keep working',
  'Стать наставником': 'Become a mentor',
  'Заняться стилем и уходом': 'Focus on style and self-care',
  'Базовый шанс': 'Base chance',
  'Подготовка': 'Preparation',
  'Квалификация': 'Qualifications',
  'Перейти в другую учебную группу': 'Move to another class group',
  'Обратиться за срочной помощью': 'Get urgent help',
  'Сразу рассказать близкому человеку': 'Tell someone close right away',
  'Составить план лечения со специалистом': 'Make a care plan with a professional',
  'Обратиться за профессиональной помощью': 'Seek professional help',
  'Рассказать близкому человеку': 'Talk to someone close',
  'Снизить нагрузку и восстановить режим': 'Reduce demands and restore a routine',
  'Пока ничего не менять': 'Make no changes for now',
  'Попросить поддержки': 'Ask for support',
  'Пока понаблюдать': 'Wait and see',
  'Обратиться за поддержкой': 'Reach out for support',
  'Вспомнить хорошее': 'Remember the good times',
  'Предложить свидание': 'Ask for a date',
  'Провести время вдвоём': 'Spend time together',
  'Поговорить о чувствах': 'Talk about feelings',
  'Поставить точку': 'End the relationship',
  'Очень низкое настроение': 'Very low mood',
  'Сниженное настроение': 'Low mood',
  'Роль в жизни героя: ': 'Role in the character’s life: ',
  'Место знакомства — ': 'Met in ',
  'Получить образование': 'Get an education',
  'Сделать карьеру': 'Build a career',
  'Создать стабильность': 'Build stability',
  'Укрепить близкие связи': 'Strengthen close relationships',
  'Сохранить здоровье': 'Maintain wellbeing',
  'Переехать и увидеть мир': 'Move and see the world',
  'Повышайте учёбу или выбирайте профессиональный путь.':
    'Improve study skills or choose a vocational path.',
  'Получите квалификацию, работу специалиста и рост.':
    'Earn qualifications, get a specialist job, and advance.',
  'Накопите достаток и стабильную занятость.':
    'Build savings and find stable employment.',
  'Развивайте доверие в семье, дружбе или романтике.':
    'Build trust in family, friendships, or romantic relationships.',
  'Следите за настроением, самочувствием и помощью.':
    'Pay attention to mood, health, and support.',
  'Измените страну проживания хотя бы однажды.':
    'Move to another country at least once.',
  'Учёба': 'Study',
  'Творчество': 'Creativity',
  'Общение': 'Social life',
  'Стиль и уход': 'Style and self-care',
  'Почитать с опекуном': 'Read with a caregiver',
  'Поиграть со сверстниками': 'Play with peers',
  'Первое самостоятельное решение': 'First independent choice',
  'Занятие для подростка': 'A choice for the teenage years',
  'Начало взрослой жизни': 'Starting adult life',
  'Решение о жизни после 65': 'A choice about life after 65',
  'Трудный выбор': 'A difficult choice',
  'Потеря близкого': 'Loss of a loved one',
  'Трудности в учебной группе': 'Difficulties with classmates',
  'Состояние психического здоровья': 'Mental health condition',
  'Общее': 'General',
  'Профессиональное': 'Vocational',
  'Высшее': 'Higher education',
  'Без работы': 'Unemployed',
  'Работа начального уровня': 'Entry-level job',
  'Работа по специальности': 'Specialist job',
  'На пенсии': 'Retired',
  'Технологии': 'Technology',
  'Здравоохранение': 'Healthcare',
  'Ремесло и производство': 'Trades and manufacturing',
  'Творческие индустрии': 'Creative industries',
  'Государственная служба': 'Public service',
  'Магазин': 'Shop',
  'Лавка': 'Market stall',
  'Кофейня': 'Cafe',
  'Практичность': 'Practicality',
  'Эмпатия': 'Empathy',
  'Опекун': 'Caregiver',
  'Друг детства': 'Childhood friend',
  'Коллега': 'Colleague',
  'Сосед': 'Neighbor',
  'Друг': 'Friend',
  'Доверенное лицо': 'Confidant',
  'Наставник': 'Mentor',
  'Соперник': 'Rival',
  'Друг на расстоянии': 'Long-distance friend',
  'Появилась симпатия к человеку по имени ': 'Developed a crush on ',
  'Начались отношения · ': 'Started a relationship with ',
  'Время вдвоём · ': 'Spent time with ',
  'Чувства оказались взаимными · ': 'The feelings were mutual with ',
  'Романтическая история завершилась · ': 'The relationship with ',
  'Умерла сестра': 'A sister died',
  'Умер брат': 'A brother died',
  'Герой провёл время с сестрой': 'The character spent time with their sister',
  'Герой провёл время с братом': 'The character spent time with their brother',
  'Мама умерла': 'Mother died',
  'Папа умер': 'Father died',
  'Герой обратился за поддержкой': 'The character reached out for support',
  'Герой вспомнил хорошие моменты': 'The character remembered good times',
  'Началась жизнь': 'Life began',
  'День рождения': 'Birthday',
  'Жизнь завершилась': 'Life ended',
  'План отменён': 'Plan cancelled',
  'получилось': 'success',
  'попытка не удалась': 'attempt failed',
  'Крайняя бедность': 'Extreme poverty',
  'Бедность': 'Poverty',
  'Скромный достаток': 'Modest means',
  'Обеспеченность': 'Financial comfort',
  'Богатство': 'Wealth',
  'Снимок для семьи': 'A family photo',
  'Завтрак без спешки': 'A relaxed breakfast',
  'Игрушка на время': 'A borrowed toy',
  'Опыты в классе': 'Experiments in class',
  'Спортивная площадка': 'The playground',
  'Потерялась тетрадь': 'A notebook went missing',
  'Попутчик по дороге': 'Company on the way',
  'Спокойная смена': 'A quiet shift',
  'Обмен вещами во дворе': 'A neighborhood swap',
  'Знакомая мелодия': 'A familiar melody',
  'Несколько дней болезни': 'Several days of illness',
  'Самочувствие подвело': 'A health setback',
  'Осмотр в поликлинике': 'A clinic check-up',
  'Контрольный осмотр': 'A follow-up check-up',
  'Прогулка рядом с домом': 'A walk close to home',
  'Беспокойные ночи': 'Restless nights',
  'Гости на кухне': 'Guests in the kitchen',
  'Общее дело со старшими': 'A project with older siblings',
  'Встреча со старшими': 'A reunion with older siblings',
  'Игра со старшими': 'A game with older siblings',
  'Домашний разговор': 'A conversation at home',
  'Семейный ритуал': 'A family ritual',
  'Библиотека на ремонте': 'The library is under renovation',
  'Библиотека снова открыта': 'The library reopens',
  'Снова за книгой': 'Back for another book',
  'Знакомые лица на площадке': 'Familiar faces at the playground',
  'Большой лист бумаги': 'A large sheet of paper',
  'Напряжение в группе': 'Tension in the group',
  'Травля в школе': 'Bullying at school',
  'Остался в стороне': 'Left out',
  'Жестокие сообщения': 'Cruel messages',
  'Резкий приступ тревоги': 'A sudden wave of anxiety',
  'Тяжёлый конфликт дома': 'A serious conflict at home',
  'Учёба пошла хуже': 'School became more difficult',
  'Нарушение личных границ': 'A boundary was crossed',
  'Компания распалась': 'The friend group fell apart',
  'Неловкая ситуация перед всеми': 'An embarrassing moment in front of everyone',
  'Сон постоянно сбивается': 'Sleep has been disrupted',
  'С предубеждением столкнулись всерьёз': 'A serious experience of prejudice',
  'Небезопасная дорога': 'An unsafe route',
  'Денег стало особенно мало': 'Money became especially tight',
  'Планы пришлось отложить': 'Plans had to be postponed',
  'Общий школьный проект': 'A group school project',
  'Рисунок на выставке': 'A drawing in the exhibition',
  'Автобус не пришёл': 'The bus never came',
  'Записка от друга': 'A note from a friend',
  'Обычная неделя в школе': 'An ordinary week at school',
  'Открытое занятие': 'An open study session',
  'Открытая репетиция': 'An open rehearsal',
  'Общий стол': 'A community meal',
  'На работе отменили смены': 'Work shifts were cut',
  'Коллега предложил смену': 'A colleague offered a shift',
  'В расписании пока пусто': 'The schedule is still empty',
  'Знакомство на работе': 'Meeting a coworker',
  'Разговор после смены': 'A conversation after work',
  'Подорожали продукты': 'Groceries cost more',
  'Деньги до конца месяца': 'Making money last until payday',
  'Ярмарка вакансий': 'A job fair',
  'Первый месяц после переезда': 'The first month after moving',
  'Сосед помог освоиться': 'A neighbor helped the character settle in',
  'Встреча с соседом': 'A conversation with a neighbor',
  'Закрылся общественный зал': 'The community hall closed',
  'Занятия снова идут': 'Activities resume',
  'Коробка старых фотографий': 'A box of old photos',
  'Общий сад': 'A community garden',
  'Звонок домой': 'A call home',
  'Ливень и вечер за книгами': 'A rainy evening with books',
  'Ливень нарушил дорогу на работу': 'Heavy rain disrupted the commute',
  'День под дождём': 'A rainy day',
  'На рынке стало людно': 'The market grew busy',
  'Отключилось электричество': 'The power went out',
  'Вечер вне дома': 'An evening out',
  'Гость без предупреждения': 'An unexpected guest',
  'Время для себя': 'Time to oneself',
  'Встреча спустя годы': 'A reunion years later',
  'Письмо, которое дождалось': 'A letter that waited',
  'Добро вернулось': 'Kindness came back around',
  'Инициатива местного сообщества': 'A local community initiative',
  'Сезонная перемена': 'A seasonal change',
  'Большой день на рынке': 'A big day at the market',
  'Дороги изменились': 'The routes changed',
  'Работа сообща': 'Working together',
  'Праздничный день рядом': 'A local holiday',
  'Возраст героя — ': 'Character age: ',
  'Последнее событие — ': 'Latest event: ',
  'Доверие ': 'Trust ',
  'событий вокруг героя — ': 'events around the character: ',
  'достаток ': 'wealth ',
  'ед.': 'units',
  'есть прогресс по плану «': 'progress on the “',
  '» выбран. Он начнёт действовать со следующего хода.': '” plan. It takes effect next turn.',
  'План отменён. Со следующего хода герой проживает месяцы без выбранного занятия.':
    'Plan cancelled. Starting next turn, the character will live without a selected activity.',
  'Новая черта — ': 'New trait: ',
  'Время продвинулось на ': 'Time advanced by ',
  'Ход остановлен: ': 'Turn stopped: ',
  'Ход завершился в возрасте ': 'Turn ended at age ',
  'Причина смерти — ': 'Cause of death: ',
  'Возраст': 'Age',
  'Причина': 'Cause',
  'Уровень': 'Level',
  'Уровень ': 'Level ',
  'Вместе с ': 'Together with ',
  'Открыто': 'Open',
  'Открыто ': 'Unlocked ',
  ' из ': ' of ',
  ' открыто': ' unlocked',
  'Переезд в страну «': 'Moved to ',
  'Страна рождения — ': 'Birth country: ',
  'Сменит страну проживания за ': 'Changes country of residence for ',
  ' ед. достатка.': ' wealth units.',
  'После насмешек на занятии стало трудно возвращаться в группу.':
    'After being mocked in class, returning to the group became difficult.',
  'За три месяца стало труднее общаться. Пора решить, как изменить ситуацию.':
    'After three months, socializing became harder. It is time to decide what to change.',
  'С каждым месяцем становилось легче. Появились силы на привычные дела.':
    'Each month felt a little easier, and energy for everyday activities returned.',
  'Постепенно стало легче просить о помощи и возвращаться к обычным делам.':
    'It gradually became easier to ask for help and return to everyday activities.',
  'Поддержка стала частью жизни, а тяжёлый период постепенно остался позади.':
    'Support became part of life, and the difficult period gradually passed.',
  'Герой решил пока отложить разговор.': 'The character decided to put off the conversation for now.',
  'В новой группе можно постепенно освоиться.': 'It is possible to settle into a new group gradually.',
  'Вместе с братом.': 'Together with a brother.',
  'Вместе с сестрой.': 'Together with a sister.',
  'Смерть': 'Death',
  'Симпатия': 'Crush',
  'Отношения': 'Relationship',
  'Любовь': 'Love',
  'Сейчас нет': 'Not right now',
  'Умер': 'Died',
  'Умерла': 'Died',
  'Возраст героя': 'Character age',
  'Психическое здоровье': 'Mental health',
  'Физическое здоровье': 'Physical health',
  'Есть поддержка': 'Support is available',
  'Нет поддержки': 'No support',
  'Важное событие': 'Important event',
  'Продолжить жизнь': 'Continue life',
  'Начать новую жизнь': 'Start a new life',
  'Показать шансы': 'Show odds',
  'Условия выбора': 'Choice conditions',
  'Детали': 'Details',
  'Переехать: ': 'Move to: ',
  'Выбрать траекторию: ': 'Choose career path: ',
  'Начать проект: ': 'Start project: ',
  'Основной шанс': 'Base chance',
  'Устойчивость': 'Resilience',
  'Поддержка семьи': 'Family support',
  'Крепость под столом': 'A fort under the table',
  'Старшие натянули плед между стульями. Из укрытия по очереди показывали пальцы и смешили всю комнату.':
    'The older children draped a blanket between two chairs. From inside the fort, they took turns wiggling their fingers and making the whole room laugh.',
  'Театр на стене': 'Shadow theater',
  'Старшие направили лампу на стену и стали показывать тени ладонями. Особенно смешно получался ушастый зверь.':
    'The older children pointed a lamp at the wall and made shadows with their hands. The big-eared animal was especially funny.',
  'Башня до потолка': 'A tower almost to the ceiling',
  'Старшие складывали кубики один на другой, пока башня не рухнула. Больше всего всем хотелось повторить именно этот момент.':
    'The older children stacked blocks until the tower toppled. Everyone most wanted to repeat that part.',
  'Концерт на кухне': 'A kitchen concert',
  'Старшие придумали ритм из хлопков и постукиваний ложками. Пришлось сделать паузу, когда кто-то из взрослых рассмеялся.':
    'The older children made a rhythm by clapping and tapping spoons. They had to pause when one of the adults burst out laughing.',
  'Прятки с платком': 'Hide-and-seek with a scarf',
  'Старшие по очереди закрывали лицо платком и неожиданно выглядывали сбоку. Игра продолжалась, пока всем не надоело смеяться.':
    'The older children took turns hiding their faces behind a scarf and popping out from the side. They played until everyone had laughed enough.',
  'Поезд из подушек': 'A pillow train',
  'Старшие выстроили подушки вдоль ковра и придумали остановкам названия. Для каждой остановки нашёлся свой смешной звук.':
    'The older children lined pillows along the rug and named each stop. They came up with a silly sound for every one.',
  'Мимо пекарни': 'Past the bakery',
  'От пекарни пахло хлебом. Семья замедлила шаг и немного постояла у тёплой витрины.':
    'The bakery smelled of fresh bread. The family slowed down and lingered by the warm shop window.',
  'К деревьям у дома': 'The trees near home',
  'На прогулке остановились под деревом. Пока взрослые разговаривали, ветер шевелил листья над головой.':
    'The family stopped beneath a tree during their walk. The adults talked while the leaves rustled overhead.',
  'Лужи после дождя': 'Puddles after the rain',
  'После дождя на тротуаре остались лужи. Семья выбрала длинную дорогу, чтобы успеть погулять до вечера.':
    'Rain left puddles on the sidewalk. The family took the longer route to enjoy their walk before evening.',
  'Прогулка у фонаря': 'A walk by lamplight',
  'Улицы уже начали темнеть. На обратном пути семья задержалась у первого зажжённого фонаря.':
    'The streets were growing dim. On the way home, the family paused by the first streetlamp to come on.',
  'Дорога через двор': 'The path through the courtyard',
  'Во дворе на скамейке сидели знакомые. Короткое приветствие превратилось в разговор о том, как прошёл день.':
    'Some acquaintances were sitting on a courtyard bench. A quick hello turned into a conversation about the day.',
  'Шум за окном': 'Noise outside the window',
  'С улицы долго доносились голоса. В доме зажгли маленькую лампу и дождались, пока снова станет тихо.':
    'Voices carried in from the street for a long time. A small lamp was turned on, and everyone waited for the noise to fade.',
  'Сон урывками': 'A restless night',
  'Едва в доме наступала тишина, кто-нибудь опять просыпался. Утром даже обычный чай пришлось делать в полусне.':
    'Just as the house grew quiet, someone would wake again. In the morning, even making tea felt like a half-asleep task.',
  'Вечер не по распорядку': 'An off-schedule evening',
  'Обычное время сна сбилось. Заснуть удалось поздно, когда все уже успели устать.':
    'The usual bedtime routine fell apart. Everyone was already tired by the time they finally got to sleep.',
  'Неспокойный рассвет': 'An unsettled dawn',
  'Задолго до утра в комнате уже горел свет. День начался раньше, чем хотелось.':
    'The room was already lit well before morning. The day began earlier than anyone wanted.',
  'Гости с дороги': 'Visitors passing through',
  'Родственники заехали ненадолго, но разговоры у двери продолжились за столом. Уходить так быстро уже никому не хотелось.':
    'Relatives stopped by briefly, but a conversation at the door carried on around the table. No one wanted them to leave so soon.',
  'Вечер со старыми историями': 'An evening of old stories',
  'Кто-то из родных вспомнил прежний дом. Остальные перебивали друг друга, чтобы добавить забытые подробности.':
    'A relative remembered their old home. Everyone else chimed in to add the details they had forgotten.',
  'Вместе на кухне': 'Together in the kitchen',
  'Гости пришли помочь с угощением. Пока на кухне звенела посуда, в соседней комнате тихо разговаривали.':
    'The visitors came to help prepare food. Dishes clinked in the kitchen while people talked quietly in the next room.',
  'Песня перед сном': 'A song before bed',
  'Вместо сказки кто-то из близких напел знакомую мелодию. В комнате постепенно стало тише.':
    'Instead of a story, someone close sang a familiar tune. The room gradually grew quiet.',
  'История с продолжением': 'A story to be continued',
  'Вечерняя сказка закончилась на самом интересном месте. Близкие пообещали завтра вспомнить, что было дальше.':
    'The bedtime story ended at the most exciting part. The family promised to pick it up again tomorrow.',
  'Тихий свет': 'A soft light',
  'Перед сном оставили только свет в коридоре. Кто-то из близких ещё немного посидел рядом.':
    'Only the hallway light was left on at bedtime. Someone close stayed nearby a little longer.',
  'Лица в отражении': 'Faces in the reflection',
  'Дома сделали снимок в зеркале. На краю кадра осталась протянутая рука, которой все придерживали друг друга.':
    'The family took a photo in the mirror. At the edge of the frame, a hand reached out to steady someone.',
  'Фотография на холодильнике': 'A photo on the fridge',
  'Распечатали домашний снимок и прикрепили его магнитом. На кухне стало на одну маленькую семейную историю больше.':
    'A family photo was printed and pinned to the fridge with a magnet. The kitchen gained one more little family story.',
  'Крошки на столе': 'Crumbs on the table',
  'За завтраком кто-то уронил кусочек хлеба. Убирать его сразу не стали, разговор оказался важнее.':
    'Someone dropped a piece of bread at breakfast. No one rushed to clean it up; the conversation mattered more.',
  'Утро под тихое радио': 'A morning with the radio',
  'Пока на кухне играло радио, никто не торопился вставать из-за стола. Завтрак впервые за долгое время занял целое утро.':
    'With the radio playing in the kitchen, no one hurried away from the table. For the first time in a while, breakfast filled the whole morning.',
  'Погремушка из коробки': 'A rattle from the box',
  'Знакомые отдали погремушку. Из всех игрушек именно её звук дольше всего удерживал внимание.':
    'Acquaintances passed along a rattle. Of all the toys, its sound held the baby’s attention the longest.',
  'Игрушка из соседнего дома': 'A toy from next door',
  'Соседи одолжили мягкую игрушку. К вечеру она успела побывать на диване, в прихожей и рядом с кроватью.':
    'The neighbors lent a stuffed toy. By evening, it had been on the sofa, in the hallway, and beside the bed.',
  'Новое имя для чашки': 'A new name for the cup',
  'У обычной чашки неожиданно появилось смешное название. Весь вечер домашние называли её только так.':
    'An ordinary cup unexpectedly got a funny new name. The family called it that all evening.',
  'Слово за словом': 'One word at a time',
  'За столом герой повторил знакомый звук совсем по-новому. Кто-то из близких предложил считать это первым названием для кота.':
    'At the table, the character gave a familiar sound a new twist. Someone close suggested it could be the cat’s first name.',
  'Очередь на качели': 'A turn on the swings',
  'Во дворе долго делили качели. Дети сами придумали считать до десяти и меняться местами.':
    'The children took a while to sort out turns on the swings. They came up with a rule to count to ten before switching.',
  'Мелки во дворе': 'Sidewalk chalk',
  'Кто-то вынес коробку мелков. Через несколько минут на асфальте появилась дорога, по которой захотели пройти все.':
    'Someone brought out a box of chalk. Soon a road appeared on the pavement, and everyone wanted to follow it.',
  'Пара минут до звонка': 'A few minutes before the bell',
  'На перемене нашлось тихое место у окна. До следующего урока удалось просто посмотреть во двор.':
    'There was a quiet spot by the window during break. The character watched the courtyard until the next class.',
  'Урок закончился пораньше': 'Class ended early',
  'Класс отпустили на несколько минут раньше. Этого оказалось достаточно, чтобы неторопливо собрать вещи.':
    'Class let out a few minutes early, leaving enough time to pack up without rushing.',
  'Плакат для класса': 'A classroom poster',
  'Группе поручили сделать плакат. Сначала говорили все сразу, потом удалось разделить работу.':
    'The group was asked to make a poster. At first everyone talked at once, but they eventually divided up the work.',
  'Доклад на двоих': 'A presentation for two',
  'С одноклассником пришлось придумать, кто начнёт доклад, а кто ответит на вопросы. Вместе справились.':
    'A classmate and the character worked out who would start the presentation and who would answer questions. They managed it together.',
  'Воздух в стакане': 'Air in a glass',
  'На занятии перевернули стакан над водой. Опыт оказался понятнее, чем объяснение на доске.':
    'In class, the students turned a glass upside down over water. The experiment made more sense than the explanation on the board.',
  'Чертёж с ошибкой': 'A flawed diagram',
  'Во время опыта пришлось переделать рисунок. После исправления стало ясно, где скрывалась ошибка.':
    'The students had to redraw a diagram during the experiment. The correction revealed where the mistake had been.',
  'Сообщение среди дня': 'A message in the middle of the day',
  'Друг прислал короткое сообщение про давнюю шутку. Оно оказалось кстати посреди длинного дня.':
    'A friend sent a quick message about an old joke. It was a welcome moment in a long day.',
  'Встретиться на полчаса': 'A half-hour meetup',
  'Друг предложил увидеться хотя бы ненадолго. Полчаса разговора хватило, чтобы почувствовать себя лучше.':
    'A friend suggested meeting, even briefly. Half an hour of conversation was enough to lift the character’s spirits.',
  'Дорога домой вдвоём': 'Walking home together',
  'Друг предложил вместе пройти часть дороги. Оказалось, они давно не разговаривали так спокойно.':
    'A friend offered to walk part of the way home together. They realized it had been a long time since they had talked so easily.',
  'Порядок к концу смены': 'Things in order by the end of the shift',
  'Смена прошла спокойно. Удалось закончить одно дело, которое несколько недель перекладывали на потом.':
    'The shift was quiet, and the character finished a task that had been put off for weeks.',
  'Перерыв вовремя': 'A break at last',
  'На работе наконец получилось спокойно уйти на перерыв. После него привычные дела пошли легче.':
    'At last, the character managed to take a proper break at work. The usual tasks felt easier afterward.',
  'Разбор сложной задачи': 'Working through a difficult problem',
  'На встрече по подготовке обсудили задачу, которая долго не давалась. Помогло услышать чужой способ решения.':
    'The study group worked through a problem that had been difficult for a long time. Hearing someone else’s approach helped.',
  'Вопрос на полях': 'A question in the margin',
  'Герой принёс заметку с вопросом, оставшимся после домашнего занятия. Группа потратила на него целый вечер.':
    'The character brought a note with a question left over from studying at home. The group spent the whole evening discussing it.',
  'У прилавка': 'By the market stall',
  'На рынке рядом заговорили о том, что изменилось в районе. Пока дошла очередь, герой успел услышать несколько историй.':
    'People nearby started talking about changes in the neighborhood. By the time the character reached the stall, they had heard several stories.',
  'В обход рынка': 'A loop around the market',
  'Улица у рынка была полна людей. Герой медленно прошёл между рядами, прислушиваясь к обрывкам разговоров.':
    'The street by the market was crowded. The character wandered between the stalls, catching bits of conversation.',
  'Скамейка на обратной дороге': 'A bench on the way home',
  'По дороге домой герой ненадолго сел на скамейку. Дальше идти оказалось легче.':
    'On the way home, the character sat on a bench for a while. The rest of the walk felt easier.',
  'Знакомая улица с другой стороны': 'A familiar street from a new angle',
  'Вечером герой свернул с обычного маршрута. В знакомом районе нашёлся тихий двор, о котором раньше не приходилось знать.':
    'That evening, the character took a different route and found a quiet courtyard in a familiar neighborhood.',
  'Обед без телефона': 'Lunch without a phone',
  'На обед удалось отложить телефон. После нескольких спокойных минут дела перестали казаться сплошной спешкой.':
    'The character put their phone away at lunch. After a few quiet minutes, the day felt less rushed.',
  'День по своему распорядку': 'A day at their own pace',
  'Никто не менял планы в последний момент. Получилось спокойно закончить то, что давно хотелось сделать.':
    'No one changed plans at the last minute, so the character could finally finish something they had wanted to do for a while.',
  'Вечер без спешки': 'An unhurried evening',
  'Дома нашлось время приготовить что-то простое и проветрить комнату. Вечер прошёл в своём ритме.':
    'There was time to make a simple meal and air out the room. The evening unfolded at its own pace.',
  'Ливень меняет планы': 'A downpour changes the plans',
  'Лужи быстро закрыли привычную дорожку. Встречу пришлось перенести на другой день.':
    'Puddles quickly covered the usual path. The meetup had to be postponed.',
  'Дождь на весь вечер': 'Rain all evening',
  'Дождь застал героя у выхода и не стих к назначенному часу. Встречу отложили, и вечер прошёл дома.':
    'Rain caught the character at the door and had not let up by the planned time. The meetup was postponed, and the evening was spent at home.',
  'Мокрая дорога': 'A rain-soaked road',
  'После сильного дождя идти было неудобно. Герой вернулся домой и решил перенести свои планы.':
    'The heavy rain made walking difficult. The character went home and rescheduled their plans.',
  'Вместо прогулки — занятия': 'Study instead of a walk',
  'Из-за дождя выходить не хотелось. Герой достал заметки и разобрал пару отложенных вопросов.':
    'The rain made going out unappealing. The character got out their notes and worked through a couple of questions they had put aside.',
  'Книги под шум дождя': 'Books with the rain as a soundtrack',
  'Ливень сорвал планы на улице. Освободившееся время пригодилось для учёбы дома.':
    'The downpour disrupted the outdoor plans. The extra time came in handy for studying at home.',
  'Задержка на остановке': 'A delay at the stop',
  'После дождя транспорт пришёл с опозданием. До работы добрались, но к началу смены усталость уже чувствовалась.':
    'Transit ran late after the rain. The character made it to work, already feeling tired by the start of the shift.',
  'Объезд по мокрым улицам': 'A detour through wet streets',
  'Ливень нарушил движение. Пришлось добираться на работу в объезд и дольше ждать на остановке.':
    'The downpour disrupted traffic. The character had to take a detour to work and wait longer at the stop.',
  'Сумерки без света': 'Dusk without power',
  'Лампы погасли как раз перед вечерними делами. Пришлось закончить только самое срочное и остальное перенести.':
    'The lights went out just before the evening chores. Only the urgent tasks got done; the rest had to wait.',
  'Пауза в домашнем распорядке': 'A pause in the evening routine',
  'В доме внезапно стало тихо, даже холодильник перестал гудеть. До возвращения света планы пришлось отложить.':
    'The house suddenly went quiet; even the refrigerator stopped humming. Plans were put on hold until the power came back.',
  'Достижения жизни': 'Life achievements',
  'Первый шаг во взрослую жизнь': 'Into adulthood',
  'Прожито не менее 18 лет.': 'Lived at least 18 years.',
  'Путь знаний': 'A path of learning',
  'Получено высшее образование.': 'Earned a higher-education degree.',
  'Профессиональный рост': 'Career growth',
  'Выбрана карьера и достигнут уровень специалиста.': 'Chose a career and reached specialist level.',
  'Новая родина': 'A new home',
  'Совершён переезд в другую страну.': 'Moved to another country.',
  'Надёжный круг': 'A trusted circle',
  'У одного из близких доверие достигло 80.': 'Built trust of 80 or more with someone close.',
  'Через трудности': 'Through hardship',
  'Принято не менее двух решений в трудных ситуациях.': 'Made at least two difficult choices.',
  'Передать опыт': 'Passing on experience',
  'Начат жизненный проект или наставничество.': 'Started a life project or became a mentor.',
  'Долгая дорога': 'The long road',
  'Прожито 65 лет.': 'Lived to age 65.',
  'Сила была в обращении за поддержкой': 'Strength came from reaching out for support',
  'Самые заметные изменения жизни пришли после трудных решений. Повторная жизнь могла бы раньше снизить нагрузку и подключить близких.':
    'The biggest changes followed difficult choices. In another life, the character might ease the pressure sooner and lean on people close to them.',
  'Новые жизни начинаются с перемены': 'A new life begins with change',
  'Переезды дали герою новые контакты и шансы. В следующей жизни стоит раньше планировать ресурсы и сохранять связь с прошлым.':
    'Moving brought new connections and opportunities. In another life, planning resources earlier and keeping in touch with the past could help.',
  'Навык превращался в траекторию': 'A skill became a path',
  'Постоянный рост квалификации создал возможности для работы и проектов. Главный урок — не откладывать учебные шаги до позднего возраста.':
    'Steady skill-building opened doors to work and projects. The key lesson: do not put off learning until later in life.',
  'Жизнь складывалась из повседневных решений': 'A life shaped by everyday choices',
  'Центральным опытом героя стали отношения и малые шаги. В следующей жизни стоит выбрать цель раньше и чаще использовать поддержку.':
    'Relationships and small steps shaped the character’s life. In another life, setting a goal sooner and leaning on support more often could help.',
};

const englishEntries = Object.entries(englishText).sort(([a], [b]) => b.length - a.length);

export function localizeText(text: string): string {
  if (getLanguage() === 'ru') return text;
  const exact = englishText[text];
  if (exact) return exact;
  let localized = text;
  for (const [source, replacement] of englishEntries) {
    if ((source.length >= 5 || source.startsWith(' ') || source === '»') && localized.includes(source)) {
      localized = localized.replaceAll(source, replacement);
    }
  }
  return localized;
}

export function translate(key: string, fallback = ''): string {
  const language = getLanguage();
  return common[language]?.[key] ?? (language === 'ru' ? fallback : common.en?.[key] ?? localizeText(fallback));
}
