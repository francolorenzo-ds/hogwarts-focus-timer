// House points by day, week, month and year. One finished focus session is 10 points.
'use strict';

// ---- House points ----
// S.days holds the sessions finished on this device. Those from other devices come from the account.
let others = S.others || {},
  view = ['day', 'week', 'month', 'year'].includes(S.view) ? S.view : 'week',
  viewDay = dayKey(Date.now());
const toDate = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
const shift = (k, n) => {
  const d = toDate(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
const dayTotal = (k) => {
  const a = S.days[k] || { n: 0, min: 0 },
    b = others[k] || { n: 0, min: 0 };
  return { n: a.n + b.n, min: a.min + b.min };
};
const fmt = (k, o) => toDate(k).toLocaleDateString(undefined, o);

function period(v, k) {
  const d = toDate(k),
    y = d.getFullYear(),
    m = d.getMonth();
  if (v === 'week') {
    const a = shift(k, -((d.getDay() + 6) % 7));
    return [a, shift(a, 6)];
  }
  if (v === 'month') return [dayKey(new Date(y, m, 1, 12)), dayKey(new Date(y, m + 1, 0, 12))];
  if (v === 'year') return [y + '-01-01', y + '-12-31'];
  return [k, k];
}
function totalOf([a, b]) {
  const sum = { n: 0, min: 0 };
  for (const k of new Set([...Object.keys(S.days), ...Object.keys(others)]))
    if (k >= a && k <= b) {
      const t = dayTotal(k);
      sum.n += t.n;
      sum.min += t.min;
    }
  return sum;
}
function step(by) {
  if (view === 'day') viewDay = shift(viewDay, by);
  else if (view === 'week') viewDay = shift(viewDay, 7 * by);
  else {
    // Keep the day of the month where the new month has it.
    const d = toDate(viewDay),
      day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + by * (view === 'year' ? 12 : 1));
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    viewDay = dayKey(d);
  }
  if (viewDay > dayKey(Date.now())) viewDay = dayKey(Date.now());
  renderPoints();
}
function openView(v, k) {
  view = S.view = v;
  if (k) viewDay = k;
  save();
  renderPoints();
}
const minutes = (min) =>
  min < 120 ? plural(min, 'minute') : `${Math.floor(min / 60)} h ${min % 60 ? (min % 60) + ' min' : ''}`.trim();
const short = (p) => (p < 1000 ? p : (p / 1000).toFixed(1).replace('.0', '') + 'k');

function renderPoints() {
  const today = dayKey(Date.now()),
    range = period(view, viewDay),
    [a, b] = range,
    sum = totalOf(range);
  document.querySelectorAll('#views button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === view));
  const current = today >= a && today <= b;
  const sameYear = a.slice(0, 4) === today.slice(0, 4),
    md = { month: 'short', day: 'numeric' };
  $('when').textContent =
    view === 'day'
      ? current
        ? 'Today, ' + fmt(a, md)
        : fmt(a, { weekday: 'short', ...md, year: 'numeric' })
      : view === 'week'
        ? current
          ? 'This week'
          : fmt(a, md) + ' to ' + fmt(b, sameYear ? md : { ...md, year: 'numeric' })
        : view === 'month'
          ? fmt(a, { month: 'long', year: 'numeric' })
          : a.slice(0, 4);
  $('newer').disabled = current;
  $('now2').hidden = current && viewDay === today;
  $('points').textContent = plural(sum.n * 10, 'point');
  $('today').textContent = sum.n
    ? `${plural(sum.n, 'session')}, ${minutes(sum.min)} of focus`
    : current
      ? 'Each finished session earns ten.'
      : 'No sessions finished.';
  if ($('pick') !== document.activeElement) $('pick').value = viewDay;
  $('pick').max = today;

  const bar = (t, max, label, name, here, open, off) => {
    const x = el(
      'button',
      {
        type: 'button',
        className: here ? 'here' : '',
        ariaLabel: name + ': ' + plural(t.n * 10, 'point'),
        disabled: off,
        onclick: open,
      },
      el('span', { textContent: t.n ? short(t.n * 10) : '' }),
      el('i', { className: t.n ? 'got' : '', style: `height:${(t.n / max) * 100}%` }),
      el('span', { textContent: label }),
    );
    return x;
  };
  let out;
  if (view === 'day') {
    out = el(
      'div',
      { className: 'gems' },
      ...[...Array(Math.min(sum.n, 40))].map(() => el('span', { className: 'pal' })),
    );
  } else if (view === 'week') {
    const ks = [...Array(7)].map((_, i) => shift(a, i)),
      max = Math.max(4, ...ks.map((k) => dayTotal(k).n));
    out = el(
      'div',
      { className: 'bars', style: 'grid-template-columns:repeat(7,minmax(0,1fr))' },
      ...ks.map((k) =>
        bar(
          dayTotal(k),
          max,
          fmt(k, { weekday: 'short' }),
          fmt(k, { weekday: 'long', ...md }),
          k === viewDay,
          () => openView('day', k),
          k > today,
        ),
      ),
    );
  } else if (view === 'month') {
    const lead = (toDate(a).getDay() + 6) % 7,
      days = +b.slice(8);
    out = el(
      'div',
      { className: 'cal' },
      ...[...Array(7)].map((_, i) => el('span', { textContent: fmt(shift('2024-01-01', i), { weekday: 'narrow' }) })),
      ...[...Array(lead)].map(() => el('span', {})),
      ...[...Array(days)].map((_, i) => {
        const k = shift(a, i),
          n = dayTotal(k).n;
        return el('button', {
          type: 'button',
          textContent: i + 1,
          disabled: k > today,
          className:
            (n ? 'g' + (n > 5 ? 3 : n > 2 ? 2 : 1) : '') +
            (n && n * 10 >= goalOn(k) ? ' hit' : '') +
            (k === viewDay ? ' here' : ''),
          ariaLabel: fmt(k, md) + ': ' + plural(n * 10, 'point') + (n && n * 10 >= goalOn(k) ? ', goal reached' : ''),
          title: plural(n * 10, 'point'),
          onclick: () => openView('day', k),
        });
      }),
    );
  } else {
    const ms = [...Array(12)].map((_, i) => a.slice(0, 5) + String(i + 1).padStart(2, '0') + '-01'),
      ts = ms.map((k) => totalOf(period('month', k))),
      max = Math.max(4, ...ts.map((t) => t.n));
    out = el(
      'div',
      { className: 'bars year', style: 'grid-template-columns:repeat(12,minmax(0,1fr))' },
      ...ms.map((k, i) =>
        bar(
          ts[i],
          max,
          fmt(k, { month: 'narrow' }),
          fmt(k, { month: 'long' }),
          k.slice(0, 7) === viewDay.slice(0, 7),
          () => openView('month', viewDay.startsWith(k.slice(0, 7)) ? viewDay : k),
          k > today,
        ),
      ),
    );
  }
  $('chart').replaceChildren(out);
}
document.querySelectorAll('#views button').forEach((x) => (x.onclick = () => openView(x.dataset.v)));
$('older').onclick = () => step(-1);
$('newer').onclick = () => step(1);
$('now2').onclick = () => {
  viewDay = dayKey(Date.now());
  renderPoints();
};
$('pick').onchange = () => {
  const k = $('pick').value;
  if (/^[12]\d{3}-\d{2}-\d{2}$/.test(k) && k <= dayKey(Date.now())) {
    viewDay = k;
    renderPoints();
  }
};
