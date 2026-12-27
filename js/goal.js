// The daily goal and the streak of days that reached it.
'use strict';

// ---- Daily goal ----
// goal.list = [{from: day, points}] so that a new goal never changes days that are already over.
function goalOn(k) {
  const l = S.goal.list;
  let g = l.length ? l[0].points : 40;
  for (const x of l) if (x.from <= k) g = x.points;
  return g;
}
const reached = (k) => {
  const p = dayTotal(k).n * 10;
  return p > 0 && p >= goalOn(k);
};
function streaks() {
  const today = dayKey(Date.now()),
    all = [...new Set([...Object.keys(S.days), ...Object.keys(others)])].filter((k) => k <= today && reached(k)).sort();
  let run = 0,
    best = 0,
    last = '';
  for (const k of all) {
    run = last && shift(last, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    last = k;
  }
  return { now: last === today || last === shift(today, -1) ? run : 0, best };
}
function changeGoal(by) {
  const today = dayKey(Date.now()),
    points = Math.min(300, Math.max(10, goalOn(today) + by));
  const list = S.goal.list.length
    ? S.goal.list.filter((x) => x.from < today)
    : [{ from: '2000-01-01', points: goalOn(today) }];
  S.goal = { at: Date.now(), list: [...list, { from: today, points }] };
  save();
  renderProgress();
  clearTimeout(goalTimer);
  goalTimer = setTimeout(sendGoal, 800);
}
let goalTimer = 0;
function sendGoal() {
  if (!account || !S.goal.at) return;
  sending = sending.then(() =>
    account
      .doc('prefs/goal')
      .set(JSON.parse(JSON.stringify(S.goal)))
      .catch(() => {}),
  );
}
function connectGoal(db) {
  db.doc('prefs/goal').onSnapshot(
    (s) => {
      const v = s.exists ? s.data() : null;
      if (
        v &&
        v.at > S.goal.at &&
        Array.isArray(v.list) &&
        v.list.every((x) => x && /^\d{4}-\d{2}-\d{2}$/.test(x.from) && x.points > 0)
      ) {
        S.goal = JSON.parse(JSON.stringify({ at: v.at, list: v.list }));
        save();
        renderProgress();
      } else if (s.metadata && !s.metadata.fromCache && S.goal.at > (v ? v.at : 0)) {
        account = db;
        sendGoal();
      }
    },
    () => {},
  );
}
function renderGoal() {
  const today = dayKey(Date.now()),
    goal = goalOn(today),
    p = dayTotal(today).n * 10,
    run = streaks();
  $('goalN').textContent = goal + ' points';
  $('less').disabled = goal <= 10;
  $('raise').disabled = goal >= 300;
  $('goalBar').style.width = Math.min(100, (p / goal) * 100) + '%';
  $('goalText').textContent =
    p >= goal
      ? `Goal reached with ${p} points today.`
      : `${p} of ${goal} points today. ${plural((goal - p) / 10, 'session')} to go.`;
  $('streak').textContent = plural(run.now, 'day');
  $('best').textContent = plural(run.best, 'day');
}
$('less').onclick = () => changeGoal(-10);
$('raise').onclick = () => changeGoal(10);
