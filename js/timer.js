// The Pomodoro cycle: focus sessions, breaks and what happens when one ends.
'use strict';

function setMode(mode) {
  S.mode = mode;
  S.running = false;
  S.total = S.left = S.set[mode] * MIN;
}
function start() {
  if (!S.left) S.left = S.total;
  S.endAt = Date.now() + S.left;
  S.running = true;
}
function pause() {
  S.left = left();
  S.running = false;
}

function advance(counted) {
  if (S.mode === 'focus') {
    if (counted) S.cycle++;
    setMode(counted && S.cycle >= S.set.every ? 'long' : 'short');
  } else {
    if (S.mode === 'long') S.cycle = 0;
    setMode('focus');
  }
}
function finish() {
  // Another open tab may already have recorded this session.
  const end = S.endAt,
    other = load();
  if (other.endAt !== end || !other.running) {
    S = other;
    render();
    return;
  }
  const was = S.mode,
    late = Date.now() - end > MIN;
  let news = '';
  if (was === 'focus') {
    const k = dayKey(end),
      hadGoal = reached(k),
      oldRank = rankAt(allPoints()),
      d = S.days[k] || (S.days[k] = { n: 0, min: 0 });
    d.n++;
    d.min += Math.round(S.total / MIN);
    const t = S.tasks.find((t) => t.id === S.cur);
    if (t) t.n++;
    const rank = rankAt(allPoints());
    if (rank > oldRank) {
      news = ` You are now ${RANKS[rank][1]}! Unlocked: ${GIFTS[S.house][rank].toLowerCase()}.`;
      const skin = SKINS[S.house].find((x) => x[2] === RANKS[rank][0]);
      if (skin) wearSkin(skin[0]);
    } else if (!hadGoal && reached(k)) news = ` Daily goal reached, ${plural(streaks().now, 'day')} in a row!`;
  }
  sendDays();
  advance(true);
  if (S.set.auto && !late) start();
  save();
  render();
  const msg =
    was === 'focus'
      ? `Ten points to ${houseName()}! Time for a ` + NAMES[S.mode].toLowerCase() + '.' + news
      : 'Break is over. Ready to focus?';
  $('say').textContent = msg;
  toast(msg);
  if (was === 'focus') {
    confetti();
    if (news) setTimeout(confetti, 1200);
  }
  if (S.set.sound) bell();
  if (S.set.notify && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(houseName() + ' focus timer', { body: msg });
    } catch {}
  }
}

let shownDay = dayKey(Date.now());
function tick() {
  if (S.running && Date.now() >= S.endAt) return finish();
  if (S.running) drawTime();
  if (dayKey(Date.now()) !== shownDay) {
    if (viewDay === shownDay) viewDay = dayKey(Date.now());
    shownDay = dayKey(Date.now());
    render();
  }
}
