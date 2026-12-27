// The creatures in the round window: kraken, dragon, owl and plants.
'use strict';

// A shadow in the deep: eight arms hang down around the clock and curl in at the tips.
function drawKraken(t) {
  let arms = '',
    cups = '';
  for (let i = 0; i < 8; i++) {
    const n = i - 3.5,
      side = Math.sign(n),
      size = (178 + 14 * Math.sin(i * 2.4)) / 24;
    let x = 220 + n * 12,
      y = 176;
    const one = [],
      two = [];
    for (let k = 0; k <= 24; k++) {
      const u = k / 24,
        w = 11 * (1 - u) ** 0.85 + 0.4;
      const a =
        ((90 - n * 25 - side * (20 * u - 210 * u ** 3) + 24 * u * Math.sin(u * 4 - t + i * 1.9)) * Math.PI) / 180;
      const nx = -Math.sin(a),
        ny = Math.cos(a);
      one.push((x + nx * w).toFixed(1) + ' ' + (y + ny * w).toFixed(1));
      two.unshift((x - nx * w).toFixed(1) + ' ' + (y - ny * w).toFixed(1));
      if (k > 5 && k < 23) {
        const r = w * 0.28,
          cx = x + nx * w * 0.45 * side,
          cy = y + ny * w * 0.45 * side;
        cups += `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      }
      x += Math.cos(a) * size;
      y += Math.sin(a) * size;
    }
    arms += 'M' + one.join('L') + 'L' + two.join('L') + 'Z';
  }
  document.querySelectorAll('.arms').forEach((p) => p.setAttribute('d', arms));
  $('cups').setAttribute('d', cups);
  // It slowly looms closer, then sinks back.
  const near = 1 + 0.05 * Math.sin(t * 0.35);
  $('kraken').setAttribute(
    'transform',
    `translate(220 150) scale(${near.toFixed(4)}) translate(-220 ${(-150 + 3 * Math.sin(t * 0.35)).toFixed(2)})`,
  );
}

// A dragon hovers in front of the sunset and beats its wings.
function drawDragon(t) {
  const f = Math.sin(t * 2.4),
    lift = 5 * Math.sin(t * 2.4 - 1.2);
  let wings = '',
    bones = '';
  for (const d of [-1, 1]) {
    const P = (x, y) => `${f1(220 + d * x)} ${f1(y)}`;
    const wrist = P(66, 142 - 34 * f),
      tip = P(140, 176 - 52 * f),
      a = P(112, 212 - 26 * f),
      b = P(80, 226 - 14 * f),
      c = P(48, 232 - 5 * f);
    wings += `M${P(12, 178)}Q${P(38, 170 - 20 * f)} ${wrist}Q${P(108, 138 - 48 * f)} ${tip}Q${P(116, 188 - 34 * f)} ${a}Q${P(92, 204 - 20 * f)} ${b}Q${P(62, 212 - 10 * f)} ${c}Q${P(32, 220)} ${P(12, 244)}Z`;
    bones += `M${P(14, 178)}L${wrist}L${tip}M${wrist}L${a}M${wrist}L${b}M${wrist}L${c}`;
  }
  $('dWings').setAttribute('d', wings);
  $('dBones').setAttribute('d', bones);
  const one = [],
    two = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16,
      x = 220 + 34 * u * Math.sin(u * 5 - t * 1.6),
      y = 272 + 78 * u,
      w = 15 * (1 - u) + 1.5;
    one.push(f1(x - w) + ' ' + f1(y));
    two.push(f1(x + w) + ' ' + f1(y));
  }
  $('dTail').setAttribute('d', ribbon(one, two));
  $('dragon').setAttribute('transform', `translate(0 ${f1(lift)})`);
}

// A great owl breathes on its branch and now and then half opens its wings.
function drawOwl(t) {
  const open = Math.max(0, Math.sin(t * 0.55)) ** 3,
    wing = (d) => {
      const P = (x, y) => `${f1(220 + d * x)} ${f1(y)}`,
        o = open * 62;
      return `M${P(40, 172)}Q${P(62 + o * 0.8, 176 - o * 0.5)} ${P(66 + o, 222 - o * 0.4)}Q${P(68 + o * 0.95, 250)} ${P(60 + o * 0.8, 276 - o * 0.2)}L${P(54 + o * 0.6, 268)}L${P(50 + o * 0.55, 292 - o * 0.1)}L${P(44 + o * 0.35, 280)}L${P(38 + o * 0.3, 304)}Q${P(28, 250)} ${P(40, 172)}Z`;
    };
  $('oLeft').setAttribute('d', wing(-1));
  $('oRight').setAttribute('d', wing(1));
  $('owl').setAttribute(
    'transform',
    `translate(220 332) scale(1 ${(1 + 0.012 * Math.sin(t * 2)).toFixed(4)}) translate(-220 -332)`,
  );
}

// Snapping plants sway around the clock.
function drawPlants(t) {
  let stems = '',
    leaves = '';
  [...$('traps').children].forEach((trap, i) => {
    const n = i - 2,
      long = [196, 128, 246, 120, 188][i],
      one = [],
      two = [];
    let x = 220 + n * 34,
      y = 350,
      a = 0;
    for (let k = 0; k <= 20; k++) {
      const u = k / 20,
        w = 6.5 - 3 * u;
      a =
        -90 +
        n * (16 * Math.sin(u * 3.1) - 34 * u ** 3) +
        (i === 2 ? 26 * Math.sin(u * 6.2) : 0) +
        15 * u * Math.sin(t * 0.9 - u * 2.4 + i * 2.1);
      const q = (a * Math.PI) / 180,
        nx = -Math.sin(q),
        ny = Math.cos(q);
      one.push(f1(x + nx * w) + ' ' + f1(y + ny * w));
      two.push(f1(x - nx * w) + ' ' + f1(y - ny * w));
      if (k === 6 || k === 11) {
        const d = k === 6 ? 1 : -1,
          lx = nx * d,
          ly = ny * d,
          c = Math.cos(q),
          e = Math.sin(q);
        leaves += `M${f1(x)} ${f1(y)}Q${f1(x + lx * 16 + c * 16)} ${f1(y + ly * 16 + e * 16)} ${f1(x + lx * 30 + c * 6)} ${f1(y + ly * 30 + e * 6)}Q${f1(x + lx * 14 - c * 6)} ${f1(y + ly * 14 - e * 6)} ${f1(x)} ${f1(y)}Z`;
      }
      if (k < 20) {
        x += (Math.cos(q) * long) / 20;
        y += (Math.sin(q) * long) / 20;
      }
    }
    stems += ribbon(one, two);
    // Each trap opens slowly and snaps shut.
    const beat = (t * 0.22 + i * 0.37) % 1,
      gape = 30 * (beat < 0.8 ? Math.sin(((beat / 0.8) * Math.PI) / 2) : Math.max(0, 1 - (beat - 0.8) / 0.04)),
      [mouth, up, down] = trap.children;
    trap.setAttribute(
      'transform',
      `translate(${f1(x)} ${f1(y)}) rotate(${f1(a + n * 12 + (i === 2 ? 60 : 0))}) scale(${i === 2 ? 1.25 : 1})`,
    );
    up.setAttribute('transform', `rotate(${f1(-gape)})`);
    down.setAttribute('transform', `rotate(${f1(gape)})`);
    mouth.setAttribute('transform', `scale(1 ${(gape / 22).toFixed(2)})`);
  });
  $('stems').setAttribute('d', stems);
  $('leaves').setAttribute('d', leaves);
}
