// The animation loop and the drawing helpers shared by animals.js and scenes.js.
'use strict';

$('ticks').innerHTML = [...Array(60)]
  .map((_, i) => `<path d="M220 ${i % 5 ? 18 : 14}V24" transform="rotate(${i * 6} 220 220)"/>`)
  .join('');

// The serpent swims one full lap clockwise in each session. Its head marks the progress.
const LENGTH = 2 * Math.PI * 0.4,
  STEPS = 84,
  DIAMONDS = 15,
  still = matchMedia('(prefers-reduced-motion:reduce)');
const progress = () => Math.min(1, Math.max(0, 1 - left() / S.total));
let sway = 0,
  energy = 0,
  tide = 0,
  swimAt = 0,
  lastFrame = 0;

// ---- The other houses ----
const f1 = (n) => n.toFixed(1);
const ribbon = (one, two) => 'M' + one.join('L') + 'L' + two.reverse().join('L') + 'Z';
const drawScene = (t) =>
  ({ slytherin: drawKraken, gryffindor: drawDragon, ravenclaw: drawOwl, hufflepuff: drawPlants })[S.house](t);
function drawAnimal(part) {
  if (S.house === 'slytherin') drawSnake(part);
  else drawRunner(part);
}
const onRing = (a, rad) => f1(220 + rad * Math.sin(a)) + ' ' + f1(220 - rad * Math.cos(a));

// Drawn on every screen refresh. Speed changes and jumps are eased so nothing snaps.
function swim(now) {
  requestAnimationFrame(swim);
  const dt = Math.min(64, now - lastFrame);
  lastFrame = now;
  if (still.matches) return;
  const run = document.body.dataset.run,
    goal = run === 'on' ? 1 : run === 'nap' ? 0 : 0.35;
  energy += (goal - energy) * (1 - Math.exp(-dt / 500));
  if (S.mode === 'focus') {
    tide += (dt * (0.35 + 0.65 * energy)) / 1000;
    drawScene(tide);
  }
  let gap = progress() - swimAt;
  gap -= Math.round(gap); // the shortest way around the circle
  if (energy < 0.004 && Math.abs(gap) < 0.00001) return;
  swimAt += gap * (1 - Math.exp(-dt / 450));
  sway += (dt * energy) / 330;
  drawAnimal(swimAt);
}
