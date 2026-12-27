// Connects the buttons and keyboard, then starts the app. Load this file last.
'use strict';

const act = (fn) => () => {
  fn();
  save();
  render();
};
const toggle = act(() => {
  wakeAudio();
  S.running ? pause() : start();
});
const reset = act(() => setMode(S.mode));
const skip = act(() => advance(false));
$('go').onclick = toggle;
$('serpent').onclick = poke;
$('reset').onclick = reset;
$('skip').onclick = skip;
$('more').onclick = act(() => {
  S.total += 5 * MIN;
  S.running ? (S.endAt += 5 * MIN) : (S.left += 5 * MIN);
});
document.querySelectorAll('#modes button').forEach(
  (b) =>
    (b.onclick = act(() => {
      if (b.dataset.m !== S.mode) setMode(b.dataset.m);
    })),
);
$('undo').onclick = () => {
  if (undoFn) undoFn();
  undoFn = null;
  $('toast').hidden = true;
  save();
  render();
};

$('openSet').onclick = () => {
  for (const k in S.set) {
    const i = $(k);
    i.type === 'checkbox' ? (i.checked = S.set[k]) : (i.value = S.set[k]);
  }
  $('set').showModal();
};
for (const k in fresh().set)
  $(k).onchange = async (e) => {
    const i = e.target;
    if (i.type === 'number') {
      if (!i.checkValidity()) {
        i.reportValidity();
        return;
      }
      const untouched = !S.running && S.left === S.total;
      S.set[k] = +i.value;
      if (k === S.mode && untouched) setMode(S.mode);
    } else {
      if (k === 'notify' && i.checked) {
        let ok = 'denied';
        try {
          ok = await Notification.requestPermission();
        } catch {}
        if (ok !== 'granted') {
          i.checked = false;
          $('noteHint').textContent = 'This browser is blocking notifications for this page. The bell still works.';
        }
      }
      S.set[k] = i.checked;
    }
    save();
    render();
  };

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('set').open || e.target.closest('input,button')) return;
  const f = { ' ': toggle, r: reset, s: skip }[e.key.toLowerCase()];
  if (f) {
    e.preventDefault();
    f();
  }
});
addEventListener('storage', (e) => {
  if (e.key === KEY) {
    S = load();
    render();
  }
});
document.addEventListener('visibilitychange', () => {
  tick();
  keepAwake();
});
// After a reload, browsers allow sound again only once the page is touched.
addEventListener('pointerdown', () => {
  if (!audio && S.running && S.scene !== 'off') {
    wakeAudio();
    ambience();
  }
});
document.querySelectorAll('#sounds button').forEach(
  (b) =>
    (b.onclick = () => {
      S.scene = b.dataset.s;
      wakeAudio();
      previewUntil = Date.now() + 6000;
      setTimeout(ambience, 6100);
      save();
      renderSounds();
    }),
);
$('vol').oninput = () => {
  S.vol = +$('vol').value;
  previewUntil = Date.now() + 3000;
  setTimeout(ambience, 3100);
  wakeAudio();
  save();
  ambience();
};

// Browsers slow down page timers in background tabs, so a worker keeps the beat.
try {
  const w = new Worker(
    URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'], { type: 'text/javascript' })),
  );
  w.onmessage = tick;
  w.onerror = () => setInterval(tick, 250);
} catch {
  setInterval(tick, 250);
}
render();
drawScene(0);
drawAnimal((swimAt = progress()));
requestAnimationFrame(swim);
