// Shared helpers and the saved state. Everything the app remembers lives in S.
'use strict';

const $ = (id) => document.getElementById(id),
  KEY = 'pomodoro-v1',
  MIN = 60000;
const NAMES = { focus: 'Focus', short: 'Short break', long: 'Long break' };
const fresh = () => ({
  mode: 'focus',
  running: false,
  endAt: 0,
  left: 25 * MIN,
  total: 25 * MIN,
  cycle: 0,
  tasks: [],
  cur: null,
  days: {},
  draft: '',
  set: { focus: 25, short: 5, long: 15, every: 4, auto: false, sound: true, notify: false, awake: true },
  scene: 'off',
  vol: 50,
  skin: 'silver',
  house: 'slytherin',
  skinOf: {},
  others: {},
  goal: { at: 0, list: [] },
});

let shown = -1,
  quip = '',
  quipTimer = 0;
let S = load(),
  audio = null,
  toastTimer = 0,
  undoFn = null;

// Saved data stays in this browser. The app still works if storage is blocked.
function load() {
  const base = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    if (!['gryffindor', 'hufflepuff', 'ravenclaw', 'slytherin'].includes(saved.house)) delete saved.house;
    return { ...base, ...saved, set: { ...base.set, ...saved.set } };
  } catch {
    return S || base;
  }
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
}

const dayKey = (t) => {
  const d = new Date(t);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const left = () => (S.running ? Math.max(0, S.endAt - Date.now()) : S.left);
const clock = (ms) => {
  const s = Math.ceil(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
};
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
