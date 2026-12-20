const STORAGE_KEY = 'purr_sweep_lang';

function detectInitialLang() {
  try {
    const saved = window.localStorage?.getItem(STORAGE_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors in restricted environments.
  }
  if (typeof navigator !== 'undefined' && String(navigator.language || '').toLowerCase().startsWith('ru')) {
    return 'ru';
  }
  return 'en';
}

let currentLang = detectInitialLang();

const STRINGS = {
  en: {
    'page.title': 'Purr & Sweep — Пухля vs Тесла',
    'hud.time': 'TIME',
    'hud.you': 'YOU',
    'hud.online': 'ONLINE',
    'hud.bot': ({ diff }) => `BOT · ${String(diff || 'normal').toUpperCase()}`,
    'touch.dash': 'DASH',
    'start.badge': '60-SECOND LIVING ROOM SHOWDOWN',
    'start.title': 'Purr & Sweep',
    'start.story':
      '<strong>Пухля</strong> (5 kg) is standing on two paws begging for treats, and <strong>Тесла</strong> (3 kg) is ready to zoom! Ride your robot vacuums, dodge the furniture, and clean the most messes in 60 seconds to win double treats!',
    'cat.p1.desc': '5 kg • Ginger-Cream Munchkin',
    'cat.p1.quirk': '🐾 2-Paw Begging Pro',
    'cat.p1.select': 'PLAY AS ПУХЛЯ',
    'cat.p2.desc': '3 kg • Calico Munchkin',
    'cat.p2.quirk': '⚡ Nimble Zoomer',
    'cat.p2.select': 'PLAY AS ТЕСЛА',
    'room.label': 'Room:',
    'room.living': '🛋️ Living Room',
    'room.kitchen': '🍳 Kitchen',
    'room.bedroom': '🛏️ Bedroom',
    'room.name.living': 'Living Room',
    'room.name.kitchen': 'Kitchen',
    'room.name.bedroom': 'Bedroom',
    'diff.label': 'Bot Difficulty:',
    'diff.easy': 'Easy',
    'diff.normal': 'Normal',
    'diff.hard': 'Hard',
    'mode.1p': '1P vs Bot',
    'mode.create': 'Create Online',
    'mode.join': 'Join Online',
    'mode.codePlaceholder': 'Room code (e.g. K7M2)',
    'lobby.code': 'Room Code:',
    'lobby.copy': 'Copy Link',
    'lobby.copied': 'Copied!',
    'lobby.cancel': 'Cancel',
    'lobby.waiting': ({ guest, url }) => `Waiting for ${guest} — ${url}`,
    'lobby.ready': ({ code, room, guest }) => `Room ${code} (${room}) ready — you will play as ${guest}!`,
    'error.enterCode': 'Please enter a room code.',
    'controls.move': '<strong>Move:</strong> <kbd>WASD</kbd> or <kbd>Arrow Keys</kbd> • <strong>Turbo Dash:</strong> <kbd>Space</kbd> / <kbd>Shift</kbd>',
    'controls.online': '<strong>2P Online:</strong> Host picks cat • Guest gets the other cat',
    'pause.badge': 'GAME PAUSED',
    'pause.title': 'Paused',
    'pause.subtitle': 'Take a breather — treats are waiting!',
    'pause.opponent': 'Paused by opponent.',
    'pause.resume': 'Resume',
    'pause.restart': 'Restart',
    'pause.exit': 'Exit to Menu',
    'end.badge': "TIME'S UP!",
    'end.p1Win': 'Пухля Wins!',
    'end.p1Sub': 'Пухля stood up on two paws for double treats!',
    'end.p2Win': 'Тесла Wins!',
    'end.p2Sub': 'Purrr~ Тесла zoomed to victory for double treats!',
    'end.tie': "It's a Tie!",
    'end.tieSub': 'Both Munchkins share the treat jar!',
    'end.playAgain': 'Play Again',
    'end.changeMode': 'Change Mode',
    'callout.golden': 'GOLDEN FISH +5!',
    'callout.laser': 'LASER +3!',
    'callout.box': 'BOX SHIELD!',
    'callout.tangle': 'TANGLED!',
    'callout.splash': 'SPLASH!',
    'callout.milk': 'MILK SPILL!',
    'callout.kibble': 'KIBBLE!',
    'callout.crash': 'CRASH!',
    'callout.bonk': 'BONK!',
    'callout.boing': 'BOING!',
  },
  ru: {
    'page.title': 'Мур и Пылесос — Пухля против Теслы',
    'hud.time': 'ВРЕМЯ',
    'hud.you': 'ВЫ',
    'hud.online': 'ОНЛАЙН',
    'hud.bot': ({ diff }) => {
      const map = { easy: 'ЛЁГКИЙ', normal: 'НОРМА', hard: 'СЛОЖНЫЙ' };
      return `БОТ · ${map[diff] || 'НОРМА'}`;
    },
    'touch.dash': 'РЫВОК',
    'start.badge': 'УБОРКА ПО ДОМУ ЗА 60 СЕКУНД',
    'start.title': 'Мур и Пылесос',
    'start.story':
      '<strong>Пухля</strong> (5 кг) уже встал на две лапки и просит вкусняшку, а <strong>Тесла</strong> (3 кг) готова к гонке! Катайтесь на роботах-пылесосах, объезжайте мебель и соберите больше всего беспорядка за 60 секунд!',
    'cat.p1.desc': '5 кг • Рыже-кремовый манчкин',
    'cat.p1.quirk': '🐾 Профи стойки на 2 лапках',
    'cat.p1.select': 'ИГРАТЬ ЗА ПУХЛЮ',
    'cat.p2.desc': '3 кг • Трёхцветный манчкин',
    'cat.p2.quirk': '⚡ Шустрая гонщица',
    'cat.p2.select': 'ИГРАТЬ ЗА ТЕСЛУ',
    'room.label': 'Комната:',
    'room.living': '🛋️ Гостиная',
    'room.kitchen': '🍳 Кухня',
    'room.bedroom': '🛏️ Спальня',
    'room.name.living': 'Гостиная',
    'room.name.kitchen': 'Кухня',
    'room.name.bedroom': 'Спальня',
    'diff.label': 'Сложность бота:',
    'diff.easy': 'Лёгкий',
    'diff.normal': 'Нормальный',
    'diff.hard': 'Сложный',
    'mode.1p': '1 игрок против бота',
    'mode.create': 'Создать онлайн',
    'mode.join': 'Войти онлайн',
    'mode.codePlaceholder': 'Код комнаты (напр. K7M2)',
    'lobby.code': 'Код комнаты:',
    'lobby.copy': 'Скопировать ссылку',
    'lobby.copied': 'Скопировано!',
    'lobby.cancel': 'Отмена',
    'lobby.waiting': ({ guest, url }) => `Ждём ${guest === 'Пухля' ? 'Пухлю' : 'Теслу'} — ${url}`,
    'lobby.ready': ({ code, room, guest }) => `Комната ${code} (${room}) готова — вы играете за ${guest === 'Пухля' ? 'Пухлю' : 'Теслу'}!`,
    'error.enterCode': 'Пожалуйста, введите код комнаты.',
    'controls.move': '<strong>Движение:</strong> <kbd>WASD</kbd> или <kbd>Стрелки</kbd> • <strong>Рывок:</strong> <kbd>Пробел</kbd> / <kbd>Shift</kbd>',
    'controls.online': '<strong>2 игрока онлайн:</strong> Хост выбирает котика • Гость получает второго',
    'pause.badge': 'ИГРА НА ПАУЗЕ',
    'pause.title': 'Пауза',
    'pause.subtitle': 'Можно передохнуть — вкусняшки подождут!',
    'pause.opponent': 'Соперник поставил игру на паузу.',
    'pause.resume': 'Продолжить',
    'pause.restart': 'Заново',
    'pause.exit': 'В меню',
    'end.badge': 'ВРЕМЯ ВЫШЛО!',
    'end.p1Win': 'Пухля победил!',
    'end.p1Sub': 'Пухля встал на две лапки и заслужил двойную вкусняшку!',
    'end.p2Win': 'Тесла победила!',
    'end.p2Sub': 'Муррр~ Тесла примчалась к победе за двойным лакомством!',
    'end.tie': 'Ничья!',
    'end.tieSub': 'Оба пушистика делят банку с вкусняшками пополам!',
    'end.playAgain': 'Сыграть ещё',
    'end.changeMode': 'Сменить режим',
    'callout.golden': 'ЗОЛОТАЯ РЫБКА +5!',
    'callout.laser': 'ЛАЗЕР +3!',
    'callout.box': 'ЩИТ-КОРОБКА!',
    'callout.tangle': 'ЗАПУТАЛСЯ!',
    'callout.splash': 'ПЛЮХ!',
    'callout.milk': 'МОЛОКО!',
    'callout.kibble': 'ХРУМ!',
    'callout.crash': 'БАЦ!',
    'callout.bonk': 'БУМ!',
    'callout.boing': 'ПРЫГ!',
  },
};

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'en';
  try {
    window.localStorage?.setItem(STORAGE_KEY, currentLang);
  } catch {
    // Ignore storage errors.
  }
  return currentLang;
}

export function t(key, params = {}) {
  const dict = STRINGS[currentLang] || STRINGS.en;
  const fallback = STRINGS.en[key];
  const val = dict[key] !== undefined ? dict[key] : fallback;
  if (typeof val === 'function') {
    return val(params);
  }
  return val !== undefined ? val : key;
}
