// Draws the clock, the task list and the small touches: messages and confetti.
'use strict';

function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < 60; i++) {
    const b = el('i', {
      className: 'bit',
      style: `left:${Math.random() * 100}%;background:${CONFETTI[S.house][i % 5]};animation-delay:${Math.random()}s`,
    });
    document.body.append(b);
    setTimeout(() => b.remove(), 4200);
  }
}
function poke() {
  const lines = LINES[S.house][document.body.dataset.run === 'nap' ? 'nap' : S.mode].filter((l) => l !== quip);
  quip = lines[Math.floor(Math.random() * lines.length)];
  $('serpent').classList.remove('poke');
  void $('serpent').getBoundingClientRect();
  $('serpent').classList.add('poke');
  clearTimeout(quipTimer);
  quipTimer = setTimeout(() => {
    quip = '';
    $('serpent').classList.remove('poke');
    render();
  }, 3500);
  render();
}

function toast(text, undo) {
  $('toastText').textContent = text;
  undoFn = undo || null;
  $('undo').hidden = !undo;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 7000);
}

function drawTime() {
  const ms = left(),
    text = clock(ms);
  $('time').textContent = text;
  // Give every character its own slot so the digits do not jump about.
  const w = text.length > 5 ? 39 : 46,
    x0 = 220 - ((text.length - 1) * w) / 2,
    colon = text.indexOf(':');
  $('time').setAttribute('x', [...text].map((_, i) => x0 + i * w + (i < colon ? 9 : i > colon ? -9 : 0)).join(' '));
  document.title = S.running || ms < S.total ? text + ' ' + NAMES[S.mode] : houseName() + ' focus timer';
  if (still.matches) drawAnimal((swimAt = progress()));
  const on = Math.floor(progress() * 60 + 0.001);
  if (on !== shown) {
    shown = on;
    [...$('ticks').children].forEach((t, i) => t.classList.toggle('on', i < on));
  }
}

function el(tag, props, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}

function render() {
  renderHouse();
  document.body.dataset.mode = S.mode;
  document.body.dataset.run = S.running ? 'on' : S.left < S.total ? 'nap' : 'ready';
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
  $('go').textContent = S.running ? 'Pause' : S.left < S.total ? 'Resume' : 'Start';
  const cur = S.tasks.find((t) => t.id === S.cur);
  $('now').textContent =
    quip ||
    (S.mode !== 'focus'
      ? S.mode === 'short'
        ? 'The candles are lit. Step away from the screen.'
        : 'Night falls on the castle. Rest well.'
      : cur
        ? 'Working on: ' + cur.text
        : 'Pick a task, or just start.');
  $('cycle').textContent =
    `${Math.min(S.cycle, S.set.every)} of ${S.set.every} focus sessions done before a long break`;
  $('pals').innerHTML = [...Array(S.set.every)]
    .map((_, i) => `<span class="pal${i < S.cycle ? '' : ' off'}"></span>`)
    .join('');

  $('tasks').replaceChildren(
    ...S.tasks.map((t) => {
      const box = el('input', {
        type: 'checkbox',
        checked: t.done,
        ariaLabel: 'Done: ' + t.text,
        onchange() {
          t.done = box.checked;
          if (t.done && S.cur === t.id) S.cur = null;
          save();
          render();
        },
      });
      const pick = el('button', {
        type: 'button',
        className: 'pick',
        textContent: t.text,
        disabled: t.done,
        onclick() {
          S.cur = S.cur === t.id ? null : t.id;
          save();
          render();
        },
      });
      pick.setAttribute('aria-pressed', S.cur === t.id);
      const x = el('button', {
        type: 'button',
        className: 'x',
        textContent: '×',
        ariaLabel: 'Delete: ' + t.text,
        onclick() {
          const i = S.tasks.indexOf(t),
            wasCur = S.cur === t.id;
          S.tasks.splice(i, 1);
          if (wasCur) S.cur = null;
          save();
          render();
          toast('Task deleted.', () => {
            S.tasks.splice(i, 0, t);
            if (wasCur) S.cur = t.id;
          });
        },
      });
      return el(
        'li',
        { className: (t.done ? 'done ' : '') + (S.cur === t.id ? 'cur' : '') },
        el('label', {}, box),
        pick,
        el('span', {
          className: 'tag',
          textContent: S.cur === t.id ? (t.n ? 'Current, ' + t.n : 'Current') : t.n ? plural(t.n, 'session') : '',
        }),
        x,
      );
    }),
  );
  if (!S.tasks.length)
    $('tasks').append(
      el('li', {
        textContent: 'No tasks yet. Add one to keep count of its sessions.',
        style: 'border:0;padding:8px 0',
      }),
    );

  renderProgress();
  renderSounds();
  keepAwake();
  drawTime();
}
